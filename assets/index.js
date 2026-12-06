// Simple music player function
function playMusic(audioUrl) {
    if (!audioUrl) {
        console.error('No audio URL provided.');
        return;
    }
    let audio = new Audio(audioUrl);
    audio.play().catch(err => {
        console.error('Playback failed:', err);
    });
    return audio;
}

// Example usage:
// const player = playMusic('path/to/your/song.mp3');
// player.pause(); // To pause
// player.play();  // To resume
// player.currentTime = 0; // To restart
