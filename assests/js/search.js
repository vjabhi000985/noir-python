document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('doc-search');
    
    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            const term = e.target.value.toLowerCase();
            
            // Get all sub-links within the sidebar chapters
            const searchItems = document.querySelectorAll('.search-items li a');
            
            searchItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                
                // If the link text includes the search term
                if (text.includes(term)) {
                    item.parentElement.style.display = 'block';
                    
                    // Ensure the parent chapter collapse is open if a child matches
                    const parentCollapse = item.closest('.collapse');
                    if (parentCollapse && term !== '') {
                        parentCollapse.classList.add('show');
                    }
                } else {
                    item.parentElement.style.display = 'none';
                }
            });

            // If the search is cleared, reset the view
            if (term === '') {
                searchItems.forEach(item => {
                    item.parentElement.style.display = 'block';
                });
            }
        });
    }

    // Optional: Add Keyboard Shortcut (Ctrl+K or Cmd+K) to focus the search bar
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if(searchInput) searchInput.focus();
        }
    });
});