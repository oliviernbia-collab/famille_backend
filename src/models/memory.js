module.exports = (sequelize, DataTypes) => {
  const Memory = sequelize.define(
    'Memory',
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
        allowNull: true,
      },
      mediaUrl: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mediaType: {
        type: DataTypes.ENUM('photo', 'video'),
        allowNull: false,
        defaultValue: 'photo',
      },
      takenAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      uploadedBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      caption: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'memories',
    }
  );

  Memory.associate = (models) => {
    Memory.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    Memory.belongsTo(models.User, { foreignKey: 'uploadedBy', as: 'author' });
  };

  return Memory;
};
