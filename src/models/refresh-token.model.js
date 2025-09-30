import { UUIDv7 } from "../../utils/sequelize-lib.js";

export default (sequelize, DataTypes) => {
    const RefreshToken = sequelize.define(
        "RefreshToken",
        {
            id: {
                type: DataTypes.CHAR(36),
                defaultValue: UUIDv7.generate,
                primaryKey: true,
            },
            user_id: {
                type: DataTypes.CHAR(36),
            },
            token: {
                type: DataTypes.STRING,
            },
            expires_at: {
                type: DataTypes.BIGINT,
                allowNull: true,
            },
            created_at: {
                type: DataTypes.DATE(6),
                allowNull: true,
            }
        },
        {
            tableName: "refresh_tokens",
            timestamps: false,
            freezeTableName: true,
        }
    );

    RefreshToken.associate = (models) => {
        // Relasi bisa ditambahkan di sini jika diperlukan
        RefreshToken.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    };

    return RefreshToken;
};
