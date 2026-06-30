function downloadPDF(elementId, filename) {
    const element = document.getElementById(elementId);
    
    // Temporarily force light theme for accurate PDF colors
    const currentTheme = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'light');

    const opt = {
        margin:       10,
        filename:     filename,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        // Restore theme
        document.documentElement.setAttribute('data-theme', currentTheme);
    });
}

document.getElementById('download-chapter-btn')?.addEventListener('click', () => {
    downloadPDF('chapter-content', 'Python_Chapter.pdf');
});