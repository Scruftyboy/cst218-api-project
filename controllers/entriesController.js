const Entry = require("../models/Entry");
async function getAllItems(req, res) {
  try {
    const items = await Entry.find({ userId: req.userId });   // keeps ownership

    return res.status(200).json({
      message: "Entries retrieved",
      data: items
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error retrieving entries" });
  }
}

async function createItem(req, res) {
  try {
    // Example validation – updated to match your Entry model
    if (!req.body.title || req.body.title.trim() === "") {
      return res.status(400).json({ error: "title is required" });
    }

    const created = await Entry.create({
      ...req.body,
      userId: req.userId   // ownership – automatically set
    });

    return res.status(201).json({
      message: "Entry created",
      data: created
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error creating entry" });
  }
}

async function updateItem(req, res) {
  try {
    const updated = await Entry.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },   // only own entries
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Entry not found" });
    }

    return res.status(200).json({
      message: "Entry updated",
      data: updated
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error updating entry" });
  }
}

async function deleteItem(req, res) {
  try {
    const deleted = await Entry.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId   // only own entries
    });

    if (!deleted) {
      return res.status(404).json({ error: "Entry not found" });
    }

    return res.status(200).json({
      message: "Entry deleted",
      data: deleted
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error deleting entry" });
  }
}

module.exports = {
  getAllItems,
  createItem,
  updateItem,
  deleteItem
};