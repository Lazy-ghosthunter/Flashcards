const sequelize = require('../config/db');
const { DataTypes, Op} = require('sequelize');

let vistos = [];

const Card = sequelize.define('cards',{

    category:{
        type: DataTypes.STRING,
        allowNull: false
    },
    front: {
        type: DataTypes.STRING,
        allowNull: false
    },
    back:{ 
        type: DataTypes.STRING,
        allowNull: false
    }
});

    module.exports = {
        Card,
        vistos,
        cardVisto(card){
            vistos.push(card.id);
        },

        clearVistos(){
            for (let i=0; i<vistos.length;i++){
                vistos.pop();
            }
        },

        async cardsByCategory(category) {
            return await Card.findAll({
                attributes: ['id', 'front', 'back'],
                where: { category }
            });
        },
        async addCard(category, front, back) {
            return await Card.create({ category, front, back });
        },
        async randomCardFront(category) {
            return await Card.findOne({
                attributes: ['id', 'front'],
                where: { category },
                order: sequelize.random()
            });
        },
        
        async getCategories() {
            return await Card.findAll({
                attributes: [[sequelize.fn('DISTINCT', sequelize.col('category')), 'category']]
            });
        },
        async editCard(id, category, front, back) {
            const card = await Card.findOne({ where: { id } });
            if (card) {
                card.category = category;
                card.front = front;
                card.back = back;
                await card.save();
                return card;
            }
            return null;
        },
        async excluirCard(id) {
            const card = await Card.findOne({ where: { id } });
            if (card) {
                await card.destroy();
                return true;
            }
            return false;
        }
    };



