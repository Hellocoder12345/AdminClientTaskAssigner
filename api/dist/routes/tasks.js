"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const prisma_1 = __importDefault(require("../prisma"));
const router = (0, express_1.Router)();
// Get all tasks (Admin sees all, Member sees assigned)
router.get('/', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const isAdmin = req.user.role === 'ADMIN';
        const tasks = yield prisma_1.default.task.findMany({
            where: isAdmin ? {} : { assignedToId: req.user.id },
            include: {
                project: { select: { name: true } },
                assignedTo: { select: { id: true, name: true } }
            },
            orderBy: { dueDate: 'asc' }
        });
        res.json(tasks);
    }
    catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
}));
// Create task (Admin only)
router.post('/', auth_1.authenticateToken, auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, description, status, dueDate, projectId, assignedToId } = req.body;
        const task = yield prisma_1.default.task.create({
            data: {
                title,
                description,
                status: status || 'TODO',
                dueDate: dueDate ? new Date(dueDate) : null,
                projectId: parseInt(projectId),
                assignedToId: assignedToId ? parseInt(assignedToId) : null
            }
        });
        res.status(201).json(task);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
}));
// Update task status (Members can update their own tasks, Admins can update any)
router.put('/:id', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const task = yield prisma_1.default.task.findUnique({ where: { id: parseInt(id) } });
        if (!task)
            return res.status(404).json({ error: 'Task not found' });
        if (req.user.role !== 'ADMIN' && task.assignedToId !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to update this task' });
        }
        const updatedTask = yield prisma_1.default.task.update({
            where: { id: parseInt(id) },
            data: { status }
        });
        res.json(updatedTask);
    }
    catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
}));
exports.default = router;
