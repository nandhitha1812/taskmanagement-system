
const errorHandler = (err, req, res, next) => {
    console.error("ERROR:", err.message);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Mongoose validation errors
    if (err.name === "ValidationError") {
        statusCode = 400;

        const errors = Object.values(err.errors).map(
            error => error.message
        );

        message = errors.join(", ");
    }

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid task ID";
    }

    // Duplicate key error
    if (err.code === 11000) {
        statusCode = 400;
        message = "Duplicate value already exists";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

export default errorHandler;
