module.exports = (sequelize, DataTypes) => {
  const Family = sequelize.define(
    'Family',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      inviteCode: {
        type: DataTypes.STRING(8),
        allowNull: false,
        unique: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      photoUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: 'families',
    }
  );

  Family.associate = (models) => {
    Family.hasMany(models.FamilyMember, { foreignKey: 'familyId', as: 'members' });
    Family.hasMany(models.Event, { foreignKey: 'familyId', as: 'events' });
    Family.hasMany(models.Task, { foreignKey: 'familyId', as: 'tasks' });
    Family.hasMany(models.ShoppingItem, { foreignKey: 'familyId', as: 'shoppingItems' });
    Family.hasMany(models.Memory, { foreignKey: 'familyId', as: 'memories' });
    Family.hasMany(models.Conversation, { foreignKey: 'familyId', as: 'conversations' });
    Family.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
  };

  return Family;
};
