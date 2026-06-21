const { prisma } = require("../services/prismaService");

exports.getHousekeepingAlerts = async (req, res) => {
  try {
    const alerts = await prisma.alert.findMany({
      where: { type: "HOUSEKEEPING" },
      include: {
        bed: {
          include: { ward: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      alerts,
    });
  } catch (error) {
    console.error("Get alerts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch housekeeping alerts",
    });
  }
};

exports.markCleaningInProgress = async (req, res) => {
  try {
    const { bedId } = req.params;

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
      data: { status: "CLEANING_IN_PROGRESS" },
      include: { ward: true, patient: true },
    });

    await prisma.auditLog.create({
      data: {
        action: "CLEANING_IN_PROGRESS",
        oldStatus: bed.status,
        newStatus: "CLEANING_IN_PROGRESS",
        details: "Housekeeping started cleaning",
        userId: req.user.id,
        bedId,
      },
    });

    req.app.get("io").emit("bedStatusUpdated", updatedBed);

    res.json({
      success: true,
      message: "Cleaning marked as in progress",
      bed: updatedBed,
    });
  } catch (error) {
    console.error("Cleaning progress error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update cleaning status",
    });
  }
};

exports.markBedCleaned = async (req, res) => {
  try {
    const { bedId } = req.params;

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
      data: { status: "AVAILABLE" },
      include: { ward: true, patient: true },
    });

    await prisma.alert.updateMany({
      where: {
        bedId,
        type: "HOUSEKEEPING",
        isRead: false,
      },
      data: { isRead: true },
    });

    await prisma.auditLog.create({
      data: {
        action: "BED_CLEANED",
        oldStatus: bed.status,
        newStatus: "AVAILABLE",
        details: "Bed cleaned and available",
        userId: req.user.id,
        bedId,
      },
    });

    req.app.get("io").emit("bedStatusUpdated", updatedBed);

    res.json({
      success: true,
      message: "Bed cleaned and marked available",
      bed: updatedBed,
    });
  } catch (error) {
    console.error("Bed cleaned error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to mark bed as cleaned",
    });
  }
};