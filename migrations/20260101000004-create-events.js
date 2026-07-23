module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('events', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      family_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'families', key: 'id' },
        onDelete: 'CASCADE',
      },
      title: { type: Sequelize.STRING, allowNull: false },
      category: {
        type: Sequelize.ENUM('ecole', 'medecin', 'voyage', 'loisir', 'religion', 'courses', 'autre'),
        allowNull: false,
        defaultValue: 'autre',
      },
      color: { type: Sequelize.STRING(7), allowNull: true, defaultValue: '#3E7CB1' },
      start_at: { type: Sequelize.DATE, allowNull: false },
      end_at: { type: Sequelize.DATE, allowNull: true },
      location: { type: Sequelize.STRING, allowNull: true },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('events');
  },
};
