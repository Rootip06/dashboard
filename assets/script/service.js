    // Download sample PDF (generated on the fly) when user clicks
    const pdfButton = document.getElementById('dl-pdf');
    if (pdfButton) pdfButton.addEventListener('click', function(){
      const content = 'Service brochure\n\nPremium: ...\nSpecial: ...\nGold: ...';
      const blob = new Blob([content], { type: 'application/pdf' });
      // Fallback to text if PDF is not required; name it brochure.txt for compatibility
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'brochure.txt';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    });

    // Simple interactions for demo buttons
    // Load games metadata from assets/data/games.json and wire download button
    (function(){
      const dlBtn = document.getElementById('button-row1');
      const dlTrigger = document.getElementById('dl-pdf'); // reuse existing trigger if present
      let games = [];

      function startDownload(downloadPath){
        const ok = confirm(`Allow download of file:\n${downloadPath}\n\nClick OK to start download.`);
        if (!ok) return;
        const a = document.createElement('a');
        a.href = downloadPath;
        a.download = downloadPath.split('/').pop() || 'download';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }

      // fetch games.json (graceful fallback to local list)
      fetch('../data/games.zip').then(r=>{
        if (!r.ok) throw new Error('no metadata');
        return r.json();
      }).then(json=>{ games = json; }).catch(()=>{
        // fallback: try assets/data/games.json relative to current directory
        fetch('assets/data/games.json').then(r=>r.json()).then(j=>games=j).catch(()=>{ games = [] });
      }).finally(()=>{
        // if a game record exists, set download path on button dataset
        if (games && games.length){
          // pick first game for demo
          const g = games[0];
          if (dlBtn) dlBtn.dataset.download = g.path || ('downloads/'+g.filename);
          if (dlTrigger) dlTrigger.dataset.download = g.path || ('../downloads/'+g.filename);
        }
      });

      if (dlBtn) dlBtn.addEventListener('click', ()=>{
        const dataPath = dlBtn.dataset.download || window.SERVICE_DOWNLOAD_PATH || 'C:\Users\eyuel\Downloads\Pro Evolution Soccer 2017.zip';
        startDownload(dataPath);
      });

      if (dlTrigger) dlTrigger.addEventListener('click', (e)=>{
        const dataPath = e.currentTarget.dataset.download || window.SERVICE_DOWNLOAD_PATH || 'downloads/pes2017.zip ';
        startDownload(dataPath);
      });

    })();

    const contactButton = document.getElementById('button-row2');
    if (contactButton && contactButton.tagName === 'BUTTON') contactButton.addEventListener('click', ()=>{
      window.location.href = 'contact.html';
    });