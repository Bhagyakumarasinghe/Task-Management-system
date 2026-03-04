const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const verifyToken = require("../middleware/auth"); // JWT verification

// GET all tasks for a user
router.get("/", verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id });
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE task
router.post("/", verifyToken, async (req, res) => {
  const { title, description, priority } = req.body; // include priority
  try {
    const newTask = new Task({
      userId: req.user.id,
      title,
      description,
      priority: priority || "low", // default priority to low
    });
    await newTask.save();
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /tasks/:id → toggle completed or update fields
router.patch("/:id", verifyToken, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Toggle completed if no explicit value sent
    if (req.body.completed !== undefined) {
      task.completed = req.body.completed;
    } else {
      task.completed = !task.completed;
    }

    // Optional: update title, description, priority
    if (req.body.title) task.title = req.body.title;
    if (req.body.description) task.description = req.body.description;
    if (req.body.priority) task.priority = req.body.priority;

    await task.save();
    res.status(200).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /tasks/:id → delete task
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) return res.status(404).json({ message: "Task not found" });

    res.status(200).json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;