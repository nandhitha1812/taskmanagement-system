const logger = (req, res, next) => {
    console.log("LOGGER MIDDLEWARE IS WORKING!");
    console.log(`${req.method} ${req.url}`);

    next();
};

export default logger;