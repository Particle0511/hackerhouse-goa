document.addEventListener('DOMContentLoaded', () => {
  const homePage = document.getElementById('homePage');
  const inputPage = document.getElementById('inputPage');
  const resultPage = document.getElementById('resultPage');

  const navToInputBtn = document.getElementById('navToInputBtn');
  const homeLinks = document.querySelectorAll('.logo-home-link');
  const generateAgainBtn = document.getElementById('generateAgainBtn');
  
  const photoInput = document.getElementById('photoInput');
  const fileNameDisplay = document.getElementById('fileNameDisplay');
  const nameInput = document.getElementById('nameInput');
  const cityInput = document.getElementById('cityInput');
  const techInput = document.getElementById('techInput');
  const domainInput = document.getElementById('domainInput');
  const paceInput = document.getElementById('paceInput');
  const generateCardBtn = document.getElementById('generateCardBtn');

  const cardWrapper = document.getElementById('cardWrapper');
  const cardInner = document.getElementById('cardInner');
  const actionButtons = document.getElementById('actionButtons');
  const flipHint = document.getElementById('flipHint');
  
  const downloadBtn = document.getElementById('downloadBtn');
  const shareXBtn = document.getElementById('shareXBtn');

  window.cardData = { photoDataUrl: null };

  function smoothTransition(hidePage, showPage, callback) {
    hidePage.style.opacity = '0';
    setTimeout(() => {
      hidePage.style.display = 'none';
      showPage.style.display = 'block';
      showPage.style.opacity = '0';
      setTimeout(() => {
        showPage.style.opacity = '1';
        if(callback) callback();
      }, 10);
    }, 300); 
  }

  navToInputBtn.addEventListener('click', () => smoothTransition(homePage, inputPage));
  generateAgainBtn.addEventListener('click', () => smoothTransition(resultPage, inputPage, resetAnimations));
  
  homeLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (homePage.style.display !== 'block') {
        if (inputPage.style.display === 'block') smoothTransition(inputPage, homePage);
        if (resultPage.style.display === 'block') smoothTransition(resultPage, homePage, resetAnimations);
      }
    });
  });

  photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      let fileName = file.name.length > 25 ? file.name.substring(0, 22) + '...' : file.name;
      fileNameDisplay.textContent = fileName;
      fileNameDisplay.style.color = "#000"; 
      
      const reader = new FileReader();
      reader.onload = (event) => window.cardData.photoDataUrl = event.target.result;
      reader.readAsDataURL(file);
    } else {
      fileNameDisplay.textContent = "Choose image from Gallery";
      fileNameDisplay.style.color = "#8c9b88";
      window.cardData.photoDataUrl = null;
    }
  });

  cardWrapper.addEventListener('click', () => {
    cardInner.classList.toggle('flipped');
  });

  generateCardBtn.addEventListener('click', () => {
    const today = new Date();
    const dayStr = String(today.getDate()).padStart(2, '0');
    const monthStr = String(today.getMonth() + 1).padStart(2, '0');
    
    const photoUrl = window.cardData.photoDataUrl || "";
    const nameVal = nameInput.value || "Anonymous";
    const cityVal = cityInput.value || "Unknown";
    const techVal = techInput.value || "Not Specified";
    const domainVal = domainInput.value || "Not Specified";
    const paceVal = paceInput.value || "Not Specified";

    document.getElementById('displayDay').textContent = dayStr;
    document.getElementById('displayMonth').textContent = monthStr;
    document.getElementById('displayPhoto').src = photoUrl;
    document.getElementById('displayName').textContent = nameVal;
    document.getElementById('displayCity').textContent = cityVal;
    document.getElementById('displayTech').textContent = techVal;
    document.getElementById('displayDomain').textContent = domainVal;
    document.getElementById('displayPace').textContent = paceVal;

    document.getElementById('exportDay').textContent = dayStr;
    document.getElementById('exportMonth').textContent = monthStr;
    document.getElementById('exportPhoto').src = photoUrl;
    document.getElementById('exportName').textContent = nameVal;
    document.getElementById('exportCity').textContent = cityVal;
    document.getElementById('exportTech').textContent = techVal;
    document.getElementById('exportDomain').textContent = domainVal;
    document.getElementById('exportPace').textContent = paceVal;

    smoothTransition(inputPage, resultPage, () => {
      cardWrapper.classList.add('show-card');
      
      setTimeout(() => {
        cardInner.classList.add('flipped');
        
        setTimeout(() => {
          flipHint.style.opacity = '1';
          actionButtons.style.opacity = '1';
          actionButtons.style.pointerEvents = 'auto';
        }, 800);
      }, 1200); 
    });
  });

  function resetAnimations() {
    cardWrapper.classList.remove('show-card');
    cardInner.classList.remove('flipped');
    flipHint.style.opacity = '0';
    actionButtons.style.opacity = '0';
    actionButtons.style.pointerEvents = 'none';
  }

  async function generatePostcardImage() {
    const exportElement = document.getElementById('exportContainer');
    const canvas = await html2canvas(exportElement, {
      scale: 2, 
      useCORS: true,
      backgroundColor: null
    });
    
    return new Promise(resolve => {
      canvas.toBlob(blob => resolve(blob), 'image/png');
    });
  }

  downloadBtn.addEventListener('click', async () => {
    downloadBtn.textContent = "Generating...";
    try {
      const blob = await generatePostcardImage();
      const link = document.createElement('a');
      link.download = 'HHGoa_Postcard.png';
      link.href = URL.createObjectURL(blob);
      link.click();
      downloadBtn.textContent = "Download Your Card";
    } catch (err) {
      console.error(err);
      downloadBtn.textContent = "Error! Start Local Server";
      setTimeout(() => downloadBtn.textContent = "Download Your Card", 2000);
    }
  });

  shareXBtn.addEventListener('click', async () => {
    shareXBtn.textContent = "Preparing Postcard...";
    try {
      const blob = await generatePostcardImage();
      const file = new File([blob], 'HHGoa_Postcard.png', { type: 'image/png' });
      
      const tweetText = `I just secured my spot for Hacker House Goa 2026! 🌴💻 Can't wait to build with the best.\n\n#HackerHouseGoa #FrameInGoa`;

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          text: tweetText,
          files: [file]
        });
        shareXBtn.textContent = "Share to X";
      } else {
        const link = document.createElement('a');
        link.download = 'HHGoa_Postcard.png';
        link.href = URL.createObjectURL(blob);
        link.click(); 
        
        setTimeout(() => {
          alert("Your postcard has been downloaded to your device! 📸\n\nX (Twitter) will open now. Just click the Media (🖼️) button to attach your downloaded postcard to the tweet.");
          const xIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
          window.open(xIntentUrl, '_blank');
          shareXBtn.textContent = "Share to X";
        }, 600);
      }
    } catch (err) {
      console.error(err);
      shareXBtn.textContent = "Error! Start Local Server";
      setTimeout(() => shareXBtn.textContent = "Share to X", 2000);
    }
  });
});