module.exports = (sequelize, DataTypes) => {
  const FamilyMember = sequelize.define(
    'FamilyMember',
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
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('father', 'mother', 'child', 'grandparent', 'guest'),
        allowNull: false,
        defaultValue: 'child',
      },
      birthDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      joinedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'family_members',
      indexes: [{ unique: true, fields: ['family_id', 'user_id'] }],
    }
  );

  FamilyMember.associate = (models) => {
    FamilyMember.belongsTo(models.Family, { foreignKey: 'familyId', as: 'family' });
    FamilyMember.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  };

  return FamilyMember;
};
