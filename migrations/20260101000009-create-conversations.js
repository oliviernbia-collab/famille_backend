module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('conversations', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      family_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'families', key: 'id' },
        onDelete: 'CASCADE',
      },
      type: {
        type: Sequelize.ENUM('family', 'private'),
        allowNull: false,
        defaultValue: 'family',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('conversations');
  },
};
