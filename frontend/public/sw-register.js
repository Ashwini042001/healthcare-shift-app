// Service Worker Registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content is available, show update notification
              if (window.confirm('New version available! Click OK to update.')) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// PWA Install Prompt
let deferredPrompt;
let installButton;

window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent Chrome 67 and earlier from automatically showing the prompt
  e.preventDefault();
  
  // Stash the event so it can be triggered later
  deferredPrompt = e;
  
  // Show install prompt
  showInstallPrompt();
});

function showInstallPrompt() {
  // Create install prompt UI
  const installPrompt = document.createElement('div');
  installPrompt.className = 'pwa-install-prompt';
  installPrompt.innerHTML = `
    <div style="display: flex; justify-content: between; align-items: center;">
      <div>
        <h4 style="margin: 0 0 8px 0;">Install Healthcare Shifts App</h4>
        <p style="margin: 0; color: #666;">Add to your home screen for quick access</p>
      </div>
      <div style="margin-left: 16px;">
        <button id="install-button" style="background: #1890ff; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Install</button>
        <button id="dismiss-button" style="background: #f5f5f5; color: #333; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Later</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(installPrompt);
  
  // Handle install button click
  document.getElementById('install-button').addEventListener('click', () => {
    // Hide the prompt
    installPrompt.remove();
    
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      deferredPrompt = null;
    });
  });
  
  // Handle dismiss button click
  document.getElementById('dismiss-button').addEventListener('click', () => {
    installPrompt.remove();
    deferredPrompt = null;
  });
}

// Hide install prompt when app is already installed
window.addEventListener('appinstalled', (evt) => {
  console.log('App installed successfully');
  const installPrompt = document.querySelector('.pwa-install-prompt');
  if (installPrompt) {
    installPrompt.remove();
  }
});

// Background Sync for offline actions
if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
  // Register for background sync when shift actions happen offline
  window.addEventListener('offline', () => {
    console.log('App went offline - background sync enabled');
  });
  
  window.addEventListener('online', () => {
    console.log('App back online - syncing pending actions');
  });
}
