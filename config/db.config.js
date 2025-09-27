module.exports = {
    mysql : {
        USERNAME: process.env.MYSQL_USER || "user",
        PASSWORD: process.env.MYSQL_PASS || "pass",
        DB: process.env.MYSQL_DB || "db",
        HOST: process.env.MYSQL_HOST || "127.0.0.1",
        PORT: process.env.MYSQL_PORT || "9306",
        DIALECT: "mysql",
        DIALECTOPTIONS: {
            // useUTC: false,
            dateStrings: true,
        },
        OPTIONS: {
            max: 20,
            min: 1,
            acquire: 3000,
            idle: 5000
        },
        LOGGING: process.env.NODE_ENV != 'production' ? console.log : null
    },
};