module.exports = (sequelize, DataTypes) => {
  const Event = sequelize.define(
    'Event',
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
      category: {
        type: DataTypes.ENUM('ecole', 'medecin', 'voyage', 'loisir', 'religion', 'courses', 'autre'),
        allowNull: false,
        defaultValue: 'autre',
      },
      color: {
        type: DataTypes.STRING(7),
        allowNull: true,
        defaultValue: '#3E7CB1',
      },
      startAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      endAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      location: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'events',
    }
  );

  Event.associate = (models) => {
    Event.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    Event.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Event.hasMany(models.EventParticipant, { foreignKey: 'eventId', as: 'participants' });
  };

  return Event;
};
