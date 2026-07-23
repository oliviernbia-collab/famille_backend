module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE family_members MODIFY COLUMN role ENUM('parent','father','mother','child','grandparent','guest') NOT NULL DEFAULT 'child'"
    );
    await queryInterface.sequelize.query("UPDATE family_members SET role = 'father' WHERE role = 'parent'");
    await queryInterface.sequelize.query(
      "ALTER TABLE family_members MODIFY COLUMN role ENUM('father','mother','child','grandparent','guest') NOT NULL DEFAULT 'child'"
    );
  },
  down: async (queryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE family_members MODIFY COLUMN role ENUM('parent','father','mother','child','grandparent','guest') NOT NULL DEFAULT 'child'"
    );
    await queryInterface.sequelize.query("UPDATE family_members SET role = 'parent' WHERE role IN ('father','mother')");
    await queryInterface.sequelize.query(
      "ALTER TABLE family_members MODIFY COLUMN role ENUM('parent','child','grandparent','guest') NOT NULL DEFAULT 'child'"
    );
  },
};
