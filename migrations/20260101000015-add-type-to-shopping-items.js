module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('shopping_items', 'type', {
      type: Sequelize.ENUM('personal', 'child'),
      allowNull: false,
      defaultValue: 'personal',
    });
    await queryInterface.addColumn('shopping_items', 'assigned_to', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('shopping_items', 'assigned_to');
    await queryInterface.removeColumn('shopping_items', 'type');
  },
};
