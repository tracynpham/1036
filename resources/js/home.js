// to format the time for each post
console.log('home.js loaded')
const times = document.querySelectorAll('.post_time a')
for (const time of times){
    const rawTime = time.textContent.trim();
    const date = new Date(rawTime);
    // to format the datetime to javascript date nicely
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString
    const formatted = date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
    }).replace(',', '');
    time.textContent = formatted;
}