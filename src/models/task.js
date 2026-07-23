module.exports = (sequelize, DataTypes) => {
  const Task = sequelize.define(
    'Task',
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
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      assignedTo: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('pending', 'done'),
        allowNull: false,
        defaultValue: 'pending',
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      priority: {
        type: DataTypes.ENUM('low', 'medium', 'high'),
        allowNull: false,
        defaultValue: 'medium',
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM('personal', 'child'),
        allowNull: false,
        defaultValue: 'personal',
      },
    },
    {
      tableName: 'tasks',
    }
  );

  Task.associate = (models) => {
    Task.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    Task.belongsTo(models.User, { foreignKey: 'assignedTo', as: 'assignee' });
    Task.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
  };

  return Task;
};
