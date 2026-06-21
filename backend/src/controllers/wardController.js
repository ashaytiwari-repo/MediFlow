const { prisma } = require("../services/prismaService");

exports.createWard = async (req, res) => {
  try {
    const { name, floor, type } = req.body;

    if (!name || floor === undefined || !type) {
      return res.status(400).json({
        success: false,
        message: "Name, floor and type are required",
      });
    }

    const ward = await prisma.ward.create({
      data: {
        name,
        floor: Number(floor),
        type,
      },
    });

    res.status(201).json({
      success: true,
      message: "Ward created successfully",
      ward,
    });
  } catch (error) {
    console.error("Create ward error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create ward",
    });
  }
};

exports.getAllWards = async (req, res) => {
  try {
    const wards = await prisma.ward.findMany({
      include: {
        beds: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({
      success: true,
      wards,
    });
  } catch (error) {
    console.error("Get wards error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch wards",
    });
  }
};