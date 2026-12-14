
import Task from "../models/Task.js";

// CREATE TASK
export const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate,
            user: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        next(error);
    }
};


// GET ALL TASKS
export const getAllTasks = async (req, res, next) => {
    try {
        const {
            search,
            status,
            priority,
            page = 1,
            limit = 5,
            sortBy = "createdAt",
            order = "desc"
        } = req.query;

        // Always restrict results to the logged-in user
        const filter = {
            user: req.user._id
        };

        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        if (status) {
            filter.status = status;
        }

        if (priority) {
            filter.priority = priority;
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const tasksPerPage = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 5)
        );

        const skip = (currentPage - 1) * tasksPerPage;

        const allowedSortFields = [
            "createdAt",
            "title",
            "priority"
        ];

        const selectedSortField = allowedSortFields.includes(sortBy)
            ? sortBy
            : "createdAt";

        const sortOrder = order === "asc" ? 1 : -1;

        const sortOptions = {};
        sortOptions[selectedSortField] = sortOrder;

        const totalTasks = await Task.countDocuments(filter);

        const tasks = await Task.find(filter)
            .sort(sortOptions)
            .skip(skip)
            .limit(tasksPerPage);

        res.status(200).json({
            success: true,
            totalTasks,
            currentPage,
            totalPages: Math.ceil(totalTasks / tasksPerPage),
            tasksPerPage,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};


// GET TASK BY ID
export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE TASK
export const updateTask = async (req, res, next) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "status",
            "priority",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        next(error);
    }
};


// DELETE TASK
export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
