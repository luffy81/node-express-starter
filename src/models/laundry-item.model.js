import { UUIDv7 } from "../../utils/sequelize-lib.js";

export default (sequelize, DataTypes) => {
    const LaundryItem = sequelize.define(
        "LaundryItem",
        {
            id: {
                type: DataTypes.CHAR(36),
                defaultValue: UUIDv7.generate,
                primaryKey: true,
            },
            tenant_id: {
                type: DataTypes.CHAR(36),
            },
            category_id: {
                type: DataTypes.CHAR(36),
                allowNull: true,
            },
            item_code: {
                type: DataTypes.STRING,
            },
            item_name: {
                type: DataTypes.STRING,
            },
            description: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            base_price: {
                type: DataTypes.DECIMAL(15, 2),
            },
            duration_days: {
                type: DataTypes.INTEGER,
            },
            is_active: {
                type: DataTypes.BOOLEAN,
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
            tableName: "laundry_items",
            timestamps: false,
            freezeTableName: true,
        }
    );

    LaundryItem.associate = (models) => {
        // Relasi bisa ditambahkan di sini jika diperlukan
        // LaundryItem.hasMany(models.RefreshToken, { foreignKey: 'user_id', onDelete: 'CASCADE' });
    };

    return LaundryItem;
};
