const { prisma } = require("../services/prismaService");

exports.createBed = async (req, res) => {
  try {
    const { bedNumber, wardId } = req.body;

    if (!bedNumber || !wardId) {
      return res.status(400).json({
        success: false,
        message: "Bed number and ward ID are required",
      });
    }

    const bed = await prisma.bed.create({
      data: {
        bedNumber,
        wardId,
      },
      include: {
        ward: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Bed created successfully",
      bed,
    });
  } catch (error) {
    console.error("Create bed error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create bed",
    });
  }
};

exports.getAllBeds = async (req, res) => {
  try {
    const beds = await prisma.bed.findMany({
      include: {
        ward: true,
        patients: {
          where: {
            status: {
              in: ["ADMITTED", "DISCHARGE_PENDING"],
            },
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedBeds = beds.map((bed) => ({
      ...bed,
      patient: bed.patients[0] || null,
    }));

    res.json({
      success: true,
      beds: formattedBeds,
    });
  } catch (error) {
    console.error("Get beds error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch beds",
    });
  }
};

exports.updateBedStatus = async (req, res) => {
  try {
    const { bedId } = req.params;
    const { status, details } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const bed = await prisma.bed.findUnique({
      where: { id: bedId },
    });

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    const updatedBed = await prisma.bed.update({
      where: { id: bedId },
      data: { status },
      include: {
        ward: true,
        patient: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "BED_STATUS_UPDATED",
        oldStatus: bed.status,
        newStatus: status,
        details: details || null,
        userId: req.user.id,
        bedId,
      },
    });

    const io = req.app.get("io");
    io.emit("bedStatusUpdated", updatedBed);

    res.json({
      success: true,
      message: "Bed status updated successfully",
      bed: updatedBed,
    });
  } catch (error) {
    console.error("Update bed status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update bed status",
    });
  }
};