const sequelize = require('./config/db');
const express = require('express');
const exphbs = require('express-handlebars');
const bodyParser = require('body-parser');
const cardsController = require('./controllers/cardController');

sequelize.sync();

const app = express();
app.engine('handlebars', exphbs.engine({
    defaultLayout: 'layout',
    layoutsDir:__dirname+'/views/'
}));

app.set('view engine','handlebars');
app.use(bodyParser.urlencoded({extended:true}));
app.use(express.static('public'));

app.get('/flashcards', cardsController.allCategories);
app.get('/', cardsController.flashcard);

app.get('/flashcards/:id/revealed', cardsController.renderReveal);

app.get('/flashcards/add', cardsController.renderAdd);
app.post('/flashcards', cardsController.add);

app.get('/flashcards/:id/edit', cardsController.renderEdit);
app.post('/flashcards/:id/edit', cardsController.edit);

app.get('/flashcards/list',cardsController.renderCardsList);
app.get('/flashcards/previous',cardsController.previousCard);

app.get('/flashcards/:id/excluir',cardsController.excluir);






app.listen(3000, ()=> {
    console.log("Servidor rodando!! acesse em localhost:3000");
});