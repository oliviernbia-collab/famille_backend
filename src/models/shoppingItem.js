module.exports = (sequelize, DataTypes) => {
  const ShoppingItem = sequelize.define(
    'ShoppingItem',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      familyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      isChecked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      addedBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM('personal', 'child'),
        allowNull: false,
        defaultValue: 'personal',
      },
      assignedTo: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'shopping_items',
    }
  );

  ShoppingItem.associate = (models) => {
    ShoppingItem.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    ShoppingItem.belongsTo(models.User, { foreignKey: 'addedBy', as: 'author' });
    ShoppingItem.belongsTo(models.User, { foreignKey: 'assignedTo', as: 'assignee' });
  };

  return ShoppingItem;
};
