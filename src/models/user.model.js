import { UUIDv7 } from "../../utils/sequelize-lib.js";

export default (sequelize, DataTypes) => {
    const User = sequelize.define(
        "User",
        {
            id: {
                type: DataTypes.CHAR(36),
                defaultValue: UUIDv7.generate,
                primaryKey: true,
            },
            level: {
                type: DataTypes.TINYINT,
            },
            first_name: {
                type: DataTypes.STRING,
            },
            last_name: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            email: {
                type: DataTypes.STRING,
            },
            password_hash: {
                type: DataTypes.STRING,
            },
            created_at: {
                type: DataTypes.DATE(6),
                allowNull: true,
            },
            updated_at: {
                type: DataTypes.DATE(6),
                allowNull: true,
            },
            deleted_at: {
                type: DataTypes.DATE(6),
                allowNull: true,
            },
        },
        {
            tableName: "users",
            timestamps: false,
            freezeTableName: true,
        }
    );

    User.associate = (models) => {
        // Relasi bisa ditambahkan di sini jika diperlukan
        User.hasMany(models.RefreshToken, { foreignKey: 'user_id', onDelete: 'CASCADE' });
    };

    return User;
};
