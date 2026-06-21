const { prisma } = require("../services/prismaService");
const { getOccupancyForecast } = require("../services/forecastService");

exports.getDashboardStats = async (req, res) => {
  try {
    const totalBeds = await prisma.bed.count();

    const availableBeds = await prisma.bed.count({
      where: { status: "AVAILABLE" },
    });

    const occupiedBeds = await prisma.bed.count({
      where: { status: "OCCUPIED" },
    });

    const cleaningRequiredBeds = await prisma.bed.count({
      where: { status: "CLEANING_REQUIRED" },
    });

    const cleaningInProgressBeds = await prisma.bed.count({
      where: { status: "CLEANING_IN_PROGRESS" },
    });

    const blockedBeds = await prisma.bed.count({
      where: { status: "BLOCKED" },
    });

    const dischargePendingBeds = await prisma.bed.count({
      where: { status: "DISCHARGE_PENDING" },
    });

    const activePatients = await prisma.patient.count({
      where: {
        status: {
          in: ["ADMITTED", "DISCHARGE_PENDING"],
        },
      },
    });

    const dischargedPatients = await prisma.patient.count({
      where: {
        status: "DISCHARGED",
      },
    });

    const occupancyRate =
      totalBeds === 0
        ? 0
        : Number(((occupiedBeds / totalBeds) * 100).toFixed(2));

    res.json({
      success: true,
      stats: {
        totalBeds,
        availableBeds,
        occupiedBeds,
        cleaningRequiredBeds,
        cleaningInProgressBeds,
        blockedBeds,
        dischargePendingBeds,
        activePatients,
        dischargedPatients,
        occupancyRate,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
    });
  }
};

exports.getOccupancyForecast = async (req, res) => {
  try {
    const totalBeds = await prisma.bed.count();
    const occupiedBeds = await prisma.bed.count({ where: { status: "OCCUPIED" } });
    const dischargePendingBeds = await prisma.bed.count({ where: { status: "DISCHARGE_PENDING" } });
    const cleaningRequiredBeds = await prisma.bed.count({ where: { status: "CLEANING_REQUIRED" } });

    const activePatients = await prisma.patient.count({
      where: {
        status: {
          in: ["ADMITTED", "DISCHARGE_PENDING"],
        },
      },
    });

    const data = await getOccupancyForecast({
      totalBeds,
      occupiedBeds,
      dischargePendingBeds,
      cleaningRequiredBeds,
      activePatients,
    });

    res.json({
      success: true,
      forecast: data.forecast,
    });
  } catch (error) {
    console.error("Forecast error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch occupancy forecast",
    });
  }
};