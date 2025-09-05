const cardsModel = require('../models/cardsModel');
const {Op} = require('sequelize');

module.exports = {    

    async renderCardsList(req,res){
        const categoriesRaw = await cardsModel.getCategories();
        const categories = categoriesRaw.map(cat => cat.get({ plain: true }));
        const category = req.query.category;

        const cardsraw = category ? await cardsModel.cardsByCategory(category): await cardsModel.Card.findAll();
        const cards = cardsraw.map(car => car.get({ plain: true }));
        

        res.render('listedCards',  { categories, cards, selectedCategory: category });
    },

    async allCategories(req,res){
        const categories = await cardsModel.getCategories();
        const category = req.query.category;

        return categories;

    
    },

    async renderEdit(req,res){
        
        const categoriesRaw = await cardsModel.getCategories();
        const categories = categoriesRaw.map(cat => cat.get({ plain: true }));
        
        const { id } = req.params;
        const card = await cardsModel.Card.findOne({ where: { id } });
        const plainCard = card ? card.get({ plain: true }) : null;
        res.render('edit', { categories, card: plainCard });
    },

    async edit(req,res){

        const {id} = req.params;

        await cardsModel.editCard(id,req.body.category, req.body.front, req.body.back,);
        res.redirect('/flashcards/list')

    },

    async renderReveal(req,res){

        const {id} = req.params;
        const card = await cardsModel.Card.findOne({ where: { id } });
        const category = req.query.category;

        const plainCard = card.get({plain:true});
       
        res.render('revealedA',{card:plainCard,selectedCategory: category});
    },

    async flashcard(req,res){


        const categoriesRaw = await cardsModel.getCategories();
        const categories = categoriesRaw.map(cat => cat.get({ plain: true }));
        const vistos = cardsModel.vistos
        const category = req.query.category;
        if (!category) {
        return res.render('nonRevealed', { categories, card: null, message: 'Selecione uma categoria.' });
        }
        const cards = await cardsModel.Card.findAll({
            attributes: ['id'],
            where: { category },
            front: { [Op.ne]: null }
            });
        

        let card;
        let tentativas = 0;
        
        
        do {

        card = await cardsModel.randomCardFront(category);
        console.log('card found: ', card);
        
        if (card) card = card.get({ plain: true });
        tentativas++;
            if (tentativas>cards.length){
                tentativas = 0;
                break;
            }

        } while (vistos.includes(card.id));

        
        cardsModel.cardVisto(card);
        if (vistos.length >= cards.length) {
            cardsModel.clearVistos();
        }
        
        res.render('nonRevealed',{categories,card, selectedCategory: category });
        
    },

    async excluir(req,res){
        const {id} = req.params;
        cardsModel.excluirCard(id);
        res.render('listedCards')
    },

    

    renderAdd(req,res){
        res.render('addCard');
    },

    async add(req,res){

        await cardsModel.addCard(req.body.category,req.body.front,req.body.back);
    },

    async previousCard(req,res){
        const category = req.query.category;
        const categoriesRaw = await cardsModel.getCategories();
        const categories = categoriesRaw.map(cat => cat.get({ plain: true }));

        const vistos = cardsModel.vistos
        const cards = await cardsModel.Card.findAll({ where: { category } });
        const ids = cards.map(c => c.id);
        const idsVistos = vistos.filter(id => ids.includes(id));

          if (idsVistos.length < 2) {
            return res.render('nonRevealed', { message: 'Não há card anterior!' });
             }
        const previousid = idsVistos[idsVistos.length -2];
        const card = await cardsModel.Card.findOne({where:{id: previousid}});
        const plainCard = card ? card.get({ plain: true }):null;

        res.render('nonRevealed',{card: plainCard, categories, selectedCategory: category});
        console.log('vistos:', vistos);
        console.log('ids:', ids);
        console.log('idsVistos:', idsVistos);

    },


}