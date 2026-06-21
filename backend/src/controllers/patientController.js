const { prisma } = require("../services/prismaService");
const { predictDischarge } = require("../services/mlService");

const activePatientInclude = {
  where: {
    status: {
      in: ["ADMITTED", "DISCHARGE_PENDING"],
    },
  },
  take: 1,
};

exports.admitPatient = async (req, res) => {
  try {
    const { name, age, gender, diagnosis, expectedStay, bedId } = req.body;

    if (!name || !age || !gender || !bedId) {
      return res.status(400).json({
        success: false,
        message: "Name, age, gender and bedId are required",
      });
    }

    const bed = await prisma.bed.findUnique({
      where: { id: bedId },
      include: {
        patients: activePatientInclude,
      },
    });

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    if (bed.status !== "AVAILABLE" || bed.patients.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Only AVAILABLE beds without active patients can admit patients",
      });
    }

    let prediction = null;

    try {
      prediction = await predictDischarge({
        age: Number(age),
        gender,
        diagnosis: diagnosis || "",
        expectedStay: expectedStay ? Number(expectedStay) : 3,
      });
    } catch (mlError) {
      console.error("ML prediction failed:", mlError.message);
    }

    const patient = await prisma.patient.create({
      data: {
        name,
        age: Number(age),
        gender,
        diagnosis: diagnosis || null,
        expectedStay: expectedStay ? Number(expectedStay) : null,
        bedId,
        dischargeProbability: prediction?.dischargeProbability || null,
        predictedDaysRemaining: prediction?.predictedDaysRemaining || null,
      },
      include: {
        bed: {
          include: { ward: true },
        },
      },
    });

    const updatedBed = await prisma.bed.update({
      where: { id: bedId },
      data: { status: "OCCUPIED" },
      include: {
        ward: true,
        patients: activePatientInclude,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "PATIENT_ADMITTED",
        oldStatus: "AVAILABLE",
        newStatus: "OCCUPIED",
        details: prediction
          ? `${name} admitted. ML predicted ${prediction.dischargeProbability}% discharge probability.`
          : `${name} admitted. ML prediction unavailable.`,
        userId: req.user.id,
        bedId,
      },
    });

    const io = req.app.get("io");
    io.emit("patientAdmitted", { patient, bed: updatedBed });
    io.emit("bedStatusUpdated", updatedBed);

    res.status(201).json({
      success: true,
      message: "Patient admitted successfully",
      patient,
      bed: updatedBed,
      prediction,
    });
  } catch (error) {
    console.error("Admit patient error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to admit patient",
    });
  }
};

exports.markDischargePending = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { bed: true },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (!patient.bedId) {
      return res.status(400).json({
        success: false,
        message: "Patient is not assigned to a bed",
      });
    }

    const updatedPatient = await prisma.patient.update({
      where: { id: patientId },
      data: { status: "DISCHARGE_PENDING" },
    });

    const updatedBed = await prisma.bed.update({
      where: { id: patient.bedId },
      data: { status: "DISCHARGE_PENDING" },
      include: {
        ward: true,
        patients: activePatientInclude,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "DISCHARGE_PENDING_MARKED",
        oldStatus: patient.bed.status,
        newStatus: "DISCHARGE_PENDING",
        details: `${patient.name} marked for discharge`,
        userId: req.user.id,
        bedId: patient.bedId,
      },
    });

    const io = req.app.get("io");
    io.emit("dischargePending", { patient: updatedPatient, bed: updatedBed });
    io.emit("bedStatusUpdated", updatedBed);

    res.json({
      success: true,
      message: "Discharge marked as pending",
      patient: updatedPatient,
      bed: updatedBed,
    });
  } catch (error) {
    console.error("Discharge pending error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to mark discharge pending",
    });
  }
};

exports.dischargePatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { bed: true },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (!patient.bedId || !patient.bed) {
      return res.status(400).json({
        success: false,
        message: "Patient is not assigned to a bed",
      });
    }

    const oldBedId = patient.bedId;
    const oldBedNumber = patient.bed.bedNumber;
    const oldBedStatus = patient.bed.status;

    const updatedPatient = await prisma.patient.update({
      where: { id: patientId },
      data: {
        status: "DISCHARGED",
        dischargeDate: new Date(),
        bedId: null,
      },
    });

    const updatedBed = await prisma.bed.update({
      where: { id: oldBedId },
      data: { status: "CLEANING_REQUIRED" },
      include: {
        ward: true,
        patients: activePatientInclude,
      },
    });

    const alert = await prisma.alert.create({
      data: {
        type: "HOUSEKEEPING",
        message: `Bed ${oldBedNumber} requires cleaning`,
        bedId: oldBedId,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "PATIENT_DISCHARGED",
        oldStatus: oldBedStatus,
        newStatus: "CLEANING_REQUIRED",
        details: `${patient.name} discharged. Cleaning required.`,
        userId: req.user.id,
        bedId: oldBedId,
      },
    });

    const io = req.app.get("io");
    io.emit("patientDischarged", { patient: updatedPatient, bed: updatedBed });
    io.emit("housekeepingAlert", alert);
    io.emit("bedStatusUpdated", updatedBed);

    res.json({
      success: true,
      message: "Patient discharged and housekeeping alert created",
      patient: updatedPatient,
      bed: updatedBed,
      alert,
    });
  } catch (error) {
    console.error("Discharge patient error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to discharge patient",
    });
  }
};

exports.getAllPatients = async (req, res) => {
  try {
    const patients = await prisma.patient.findMany({
      include: {
        bed: {
          include: {
            ward: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({
      success: true,
      patients,
    });
  } catch (error) {
    console.error("Get patients error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch patients",
    });
  }
};