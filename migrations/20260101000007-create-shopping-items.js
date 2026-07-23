module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('shopping_items', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      family_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'families', key: 'id' },
        onDelete: 'CASCADE',
      },
      name: { type: Sequelize.STRING, allowNull: false },
      quantity: { type: Sequelize.STRING, allowNull: true },
      is_checked: { type: Sequelize.BOOLEAN, defaultValue: false },
      added_by: {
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
    await queryInterface.dropTable('shopping_items');
  },
};
