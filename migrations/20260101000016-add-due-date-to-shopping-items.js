module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('shopping_items', 'due_date', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('shopping_items', 'due_date');
  },
};
