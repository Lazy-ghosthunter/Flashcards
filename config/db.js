const {Sequelize} = require('sequelize');

const sequelize = new Sequelize('FlashcardsDB','root','79828Lu',{
    host:"localhost",
    dialect:"mysql"
});

module.exports = sequelize;