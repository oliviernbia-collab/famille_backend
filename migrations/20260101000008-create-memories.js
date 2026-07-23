module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('memories', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      family_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'families', key: 'id' },
        onDelete: 'CASCADE',
      },
      title: { type: Sequelize.STRING, allowNull: true },
      media_url: { type: Sequelize.STRING, allowNull: false },
      media_type: {
        type: Sequelize.ENUM('photo', 'video'),
        allowNull: false,
        defaultValue: 'photo',
      },
      taken_at: { type: Sequelize.DATE, allowNull: false },
      uploaded_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      caption: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('memories');
  },
};
