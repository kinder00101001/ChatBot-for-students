// Ждем, пока загрузится весь HTML, прежде чем запускать скрипт
document.addEventListener('DOMContentLoaded', () => {
    
    // Находим нужные элементы на странице
    const chatMessages = document.getElementById('chat-messages');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');

    // Обработчик клика по кнопке отправки
    sendBtn.addEventListener('click', handleSend);

    // Обработчик нажатия клавиши Enter в поле ввода
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    });

    // Основная функция отправки сообщения
    function handleSend() {
        const text = userInput.value.trim();
        if (text === '') return; // Игнорируем пустые сообщения

        // 1. Выводим сообщение пользователя
        appendMessage('user', text);
        userInput.value = ''; // Очищаем поле ввода

        // 2. Имитируем "обдумывание" ответа (задержка 600мс для естественности)
        setTimeout(async () => {
            // =====================================================================
            // GigaChat
            // const responseText = await callGigaChatAPI(text);
            
            // Локальный бот
            const responseText = getLocalResponse(text);
            // =====================================================================

            // 3. Выводим ответ бота
            appendMessage('bot', responseText);
        }, 600);
    }

    // Функция для отрисовки сообщения в интерфейсе
    function appendMessage(sender, text) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        
        // Добавляем класс в зависимости от отправителя (user-message или bot-message)
        if (sender === 'user') {
            messageDiv.classList.add('user-message');
        } else {
            messageDiv.classList.add('bot-message');
        }

        // Получаем текущее время для подписи
        const now = new Date();
        const timeString = now.getHours().toString().padStart(2, '0') + ':' + 
                           now.getMinutes().toString().padStart(2, '0');

        // Собираем HTML внутренности сообщения
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${text}</p>
            </div>
            <span class="message-time">${timeString}</span>
        `;

        chatMessages.appendChild(messageDiv);
        
        // Автоматически прокручиваем чат в самый низ при новом сообщении
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // =========================================================================
    // БЛОК ИНТЕГРАЦИИ С GIGACHAT API (ДЛЯ КУРСОВОЙ РАБОТЫ)
    // =========================================================================
    
    async function callGigaChatAPI(userMessage) {
        // ВАЖНО: В реальном проекте этот запрос должен идти на твой сервер, 
        // а не напрямую из браузера, чтобы никто не украл твой API_KEY.
        
        const API_KEY = 'ВАШ_ТОКЕН_GIGACHAT_ЗДЕСЬ';
        
        // Системный промпт - задает личность и правила для бота
        const systemPrompt = botKnowledge.systemPrompt;

        try {
            const response = await fetch('https://gigachat.devices.sberbank.ru/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${API_KEY}`
                },
                body: JSON.stringify({
                    model: "GigaChat", 
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userMessage }
                    ],
                    temperature: 0.7, // Настройка креативности ответов
                })
            });

            if (!response.ok) {
                throw new Error('Ошибка сети при запросе к GigaChat');
            }

            const data = await response.json();
            // Возвращаем текст, который сгенерировала нейросеть
            return data.choices[0].message.content; 

        } catch (error) {
            console.error('Ошибка API:', error);
            return 'Извините, сервис временно недоступен. Пожалуйста, попробуйте позже.';
        }
    }

    // =========================================================================
    // ЛОКАЛЬНАЯ ЗАГЛУШКА (РАБОТАЕТ БЕЗ ИНТЕРНЕТА И API-КЛЮЧЕЙ)
    // =========================================================================
    
    // =========================================================================
    // ЛОКАЛЬНАЯ ЗАГЛУШКА (РАБОТАЕТ БЕЗ ИНТЕРНЕТА И API-КЛЮЧЕЙ)
    // =========================================================================
    
    function getLocalResponse(text) {
        const lowerText = text.toLowerCase();

        // Проходимся по всем правилам из нашей базы знаний (knowledge.js)
        for (let item of botKnowledge.faq) {
            // Проверяем, есть ли хотя бы одно ключевое слово из списка
            for (let keyword of item.keywords) {
                if (lowerText.includes(keyword)) {
                    // Если совпадение найдено, возвращаем заготовленный ответ
                    return item.answer;
                }
            }
        }

        // Базовые вежливые ответы
        if (lowerText.includes('привет') || lowerText.includes('здравствуй')) {
            return `Здравствуйте! Я — ${botKnowledge.universityInfo.fullName}. Чем могу помочь?`;
        } 
        if (lowerText.includes('спасибо')) {
            return 'Рад был помочь! Обращайтесь, если появятся еще вопросы.';
        }
        
        // Ответ по умолчанию, с подстановкой реального телефона Политеха
        return `К сожалению, я не нашел ответа на ваш вопрос. Пожалуйста, уточните информацию по телефону ${botKnowledge.universityInfo.phone} или напишите на ${botKnowledge.universityInfo.email}.`;
    }

}); // Это закрывающая скобка для document.addEventListener