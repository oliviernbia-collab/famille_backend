module.exports = (sequelize, DataTypes) => {
  const EventParticipant = sequelize.define(
    'EventParticipant',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      eventId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'event_participants',
      updatedAt: false,
      indexes: [{ unique: true, fields: ['event_id', 'user_id'] }],
    }
  );

  EventParticipant.associate = (models) => {
    EventParticipant.belongsTo(models.Event, { foreignKey: 'eventId', as: 'event' });
    EventParticipant.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  };

  return EventParticipant;
};
