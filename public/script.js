document.addEventListener('DOMContentLoaded', () => {
    const stars = document.querySelectorAll('.star');
    const submitBtn = document.getElementById('submit-btn');
    const reviewInput = document.querySelector('#review-input');
    const message = document.getElementById('message');
    const reviewsContainer = document.getElementById('reviews-container'); // Passo 3.1
    let rating = 0;

    stars.forEach(star => {
        star.addEventListener('click', () => {
            rating = parseInt(star.dataset.value);
            updateStars(rating);
            submitBtn.disabled = false;
        });
    });

    function updateStars(rate) {
        stars.forEach(star => {
            if (parseInt(star.dataset.value) <= rate) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    // Passo 3.2: Função de renderização
    function renderReviewCard(reviewData) {
        const card = document.createElement('div');
        card.className = 'review-card';
        
        // Formatar a data
        const reviewDate = new Date(reviewData.created_at || Date.now());
        const formattedDate = reviewDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Criar estrelas
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            starsHtml += i <= reviewData.rating ? '&#9733;' : '&#9734;';
        }

        card.innerHTML = `
            <div class="card-header">
                <div class="card-stars">${starsHtml}</div>
                <div class="card-date">${formattedDate}</div>
            </div>
            <p class="card-comment">${reviewData.review || 'Sem comentário'}</p>
        `;

        return card;
    }

    submitBtn.addEventListener('click', async () => {
        const review = reviewInput.value;
        submitBtn.disabled = true;
        message.textContent = 'Enviando...';

        try {
            const response = await fetch('/api/rate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ rating, review })
            });

            const result = await response.json();
            if (response.ok) {
                message.textContent = 'Obrigado por sua avaliação!';
                
                // Passo 3.3: Renderizar o novo card
                const reviewCard = renderReviewCard(result.data);
                
                // Remover mensagem de "sem avaliações" se existir
                const noReviews = reviewsContainer.querySelector('.no-reviews');
                if (noReviews) {
                    noReviews.remove();
                }
                
                // Adicionar o novo card no topo
                reviewsContainer.insertBefore(reviewCard, reviewsContainer.firstChild);
                
                // Limpar formulário
                reviewInput.value = '';
                rating = 0;
                updateStars(0);
                
                setTimeout(() => {
                    message.textContent = '';
                }, 3000);
            } else {
                throw new Error(result.error || 'Erro ao enviar avaliação.');
            }
        } catch (error) {
            message.textContent = `Erro: ${error.message}`;
            submitBtn.disabled = false;
        }
    });

    // Adicionar mensagem inicial se não houver avaliações
    if (reviewsContainer.children.length === 0) {
        const noReviews = document.createElement('p');
        noReviews.className = 'no-reviews';
        noReviews.textContent = 'Nenhuma avaliação ainda. Seja o primeiro a avaliar!';
        reviewsContainer.appendChild(noReviews);
    }
});