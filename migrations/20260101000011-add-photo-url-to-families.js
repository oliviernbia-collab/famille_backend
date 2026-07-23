module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('families', 'photo_url', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('families', 'photo_url');
  },
};
