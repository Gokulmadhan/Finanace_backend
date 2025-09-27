import mongoose from "mongoose";

// Safe model loading to prevent "Cannot overwrite model once compiled" error
const getJewelModel = () => {
  return mongoose.models.Jewel || mongoose.model('Jewel');
};

const getTrashModel = () => {
  return mongoose.models.Trash || mongoose.model('Trash');
};

// GET /api/jewels
export const getJewels = async (req, res) => {
  try {
    const Jewel = getJewelModel();
    const jewels = await Jewel.find().sort({ createdAt: -1 });
    res.json(jewels);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jewels/:id
export const getJewelById = async (req, res) => {
  try {
    const Jewel = getJewelModel();
    const id = req.params.id;
    let jewel;

    if (mongoose.Types.ObjectId.isValid(id)) {
      jewel = await Jewel.findById(id);
    }

    if (!jewel) {
      jewel = await Jewel.findOne({ itemId: id });
    }

    if (!jewel) return res.status(404).json({ message: "Jewel not found" });

    res.json(jewel);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/jewels
export const createJewel = async (req, res) => {
  try {
    const Jewel = getJewelModel();
    const { name, category, material } = req.body;

    if (!name || !category || !material) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newJewel = new Jewel({
      name: name.trim(),
      category: category.toUpperCase(),
      material: material,
    });

    const saved = await newJewel.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Failed to create jewel:", err.message);
    res.status(400).json({ message: "Failed to create jewel", error: err.message });
  }
};

// PUT /api/jewels/:id
export const updateJewel = async (req, res) => {
  try {
    const Jewel = getJewelModel();
    const { name, category, material } = req.body;
    const id = req.params.id;

    let jewel = await Jewel.findById(id);
    if (!jewel) jewel = await Jewel.findOne({ itemId: id });
    if (!jewel) return res.status(404).json({ message: "Jewel not found" });

    if (name) jewel.name = name.trim();
    if (category) jewel.category = category.toUpperCase();
    if (material) jewel.material = material;

    const updated = await jewel.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/jewels/:id
export const deleteJewel = async (req, res) => {
  try {
    const Jewel = getJewelModel();
    const Trash = getTrashModel();
    const id = req.params.id;
    
    let jewel = await Jewel.findById(id);
    if (!jewel) jewel = await Jewel.findOne({ itemId: id });
    if (!jewel) return res.status(404).json({ message: "Jewel not found" });

    // Save to trash
    const trashEntry = new Trash({
      type: "jewel",
      data: jewel.toObject(),
    });

    await trashEntry.save();
    await Jewel.deleteOne({ _id: jewel._id });
    res.json({ message: "Jewel deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};