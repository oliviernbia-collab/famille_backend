module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('tasks', 'type', {
      type: Sequelize.ENUM('personal', 'child'),
      allowNull: false,
      defaultValue: 'personal',
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('tasks', 'type');
  },
};
