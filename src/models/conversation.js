module.exports = (sequelize, DataTypes) => {
  const Conversation = sequelize.define(
    'Conversation',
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
      type: {
        type: DataTypes.ENUM('family', 'private'),
        allowNull: false,
        defaultValue: 'family',
      },
    },
    {
      tableName: 'conversations',
    }
  );

  Conversation.associate = (models) => {
    Conversation.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    Conversation.hasMany(models.Message, { foreignKey: 'conversationId', as: 'messages' });
  };

  return Conversation;
};
