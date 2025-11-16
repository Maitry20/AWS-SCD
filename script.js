class BadgeMaker {
    constructor() {
        this.currentTemplate = 'attending';
        this.userPhoto = null;
        this.photoScale = 1;
        this.photoX = 0;
        this.photoY = 0;
        this.isDragging = false;
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupSlider();
    }

    bindEvents() {
        // Template tabs
        document.getElementById('attendingTab').addEventListener('click', () => this.switchTemplate('attending'));
        document.getElementById('speakerTab').addEventListener('click', () => this.switchTemplate('speaker'));

        // Name input
        document.getElementById('nameInput').addEventListener('input', (e) => {
            this.updateBadgeName(e.target.value);
        });

        // Photo upload
        document.getElementById('uploadBtn').addEventListener('click', () => {
            document.getElementById('photoInput').click();
        });
        
        document.getElementById('photoInput').addEventListener('change', (e) => {
            this.handlePhotoUpload(e);
        });

        // Photo controls
        document.getElementById('zoomSlider').addEventListener('input', (e) => {
            this.photoScale = parseFloat(e.target.value);
            this.updatePhotoTransform();
        });

        document.getElementById('fitToFrame').addEventListener('click', () => {
            this.fitPhotoToFrame();
        });

        // Photo dragging
        const photoContainer = document.getElementById('photoContainer');
        photoContainer.addEventListener('mousedown', (e) => this.startDrag(e));
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.endDrag());

        // Touch events for mobile
        photoContainer.addEventListener('touchstart', (e) => this.startDrag(e.touches[0]));
        document.addEventListener('touchmove', (e) => this.drag(e.touches[0]));
        document.addEventListener('touchend', () => this.endDrag());

        // Download
        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadBadge();
        });

        // Upload area drag and drop
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('border-aws-purple');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('border-aws-purple');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('border-aws-purple');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.processPhotoFile(files[0]);
            }
        });
    }

    setupSlider() {
        const slider = document.getElementById('zoomSlider');
        slider.addEventListener('mouseenter', () => {
            slider.style.boxShadow = '0 0 10px rgba(125, 60, 255, 0.5)';
        });
        slider.addEventListener('mouseleave', () => {
            slider.style.boxShadow = 'none';
        });
    }

    switchTemplate(template) {
        this.currentTemplate = template;
        
        // Update tab styles
        document.querySelectorAll('.template-tab').forEach(tab => {
            tab.classList.remove('active', 'bg-aws-purple');
            tab.classList.add('bg-gray-600');
        });
        
        const activeTab = document.getElementById(template + 'Tab');
        activeTab.classList.add('active', 'bg-aws-purple');
        activeTab.classList.remove('bg-gray-600');

        // Update badge content
        const badgeTitle = document.getElementById('badgeTitle');
        const description = document.getElementById('templateDescription');
        
        if (template === 'attending') {
            badgeTitle.textContent = 'Thrilled to be Attending';
            description.textContent = 'This will generate an Attending badge.';
        } else {
            badgeTitle.textContent = 'Proud to be Speaking';
            description.textContent = 'This will generate a Speaker badge.';
        }
    }

    handlePhotoUpload(event) {
        const file = event.target.files[0];
        if (file) {
            this.processPhotoFile(file);
        }
    }

    processPhotoFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.userPhoto = new Image();
            this.userPhoto.onload = () => {
                this.displayPhoto();
                this.showPhotoControls();
            };
            this.userPhoto.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    displayPhoto() {
        const photoElement = document.getElementById('userPhoto');
        photoElement.src = this.userPhoto.src;
        photoElement.style.opacity = '1';
        
        // Reset position and scale
        this.photoX = 0;
        this.photoY = 0;
        this.photoScale = 1;
        document.getElementById('zoomSlider').value = 1;
        
        this.updatePhotoTransform();
    }

    showPhotoControls() {
        document.getElementById('photoControls').classList.remove('hidden');
    }

    updatePhotoTransform() {
        const photoElement = document.getElementById('userPhoto');
        const container = document.getElementById('photoContainer');
        
        // Calculate dimensions to fit the container
        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;
        const imageAspect = this.userPhoto.width / this.userPhoto.height;
        const containerAspect = containerWidth / containerHeight;
        
        let width, height;
        if (imageAspect > containerAspect) {
            height = containerHeight;
            width = height * imageAspect;
        } else {
            width = containerWidth;
            height = width / imageAspect;
        }
        
        photoElement.style.width = `${width * this.photoScale}px`;
        photoElement.style.height = `${height * this.photoScale}px`;
        photoElement.style.left = `${this.photoX + (containerWidth - width * this.photoScale) / 2}px`;
        photoElement.style.top = `${this.photoY + (containerHeight - height * this.photoScale) / 2}px`;
    }

    startDrag(e) {
        if (!this.userPhoto) return;
        
        this.isDragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        
        document.getElementById('photoContainer').style.cursor = 'grabbing';
    }

    drag(e) {
        if (!this.isDragging || !this.userPhoto) return;
        
        e.preventDefault();
        
        const deltaX = e.clientX - this.lastX;
        const deltaY = e.clientY - this.lastY;
        
        this.photoX += deltaX;
        this.photoY += deltaY;
        
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        
        this.updatePhotoTransform();
    }

    endDrag() {
        this.isDragging = false;
        document.getElementById('photoContainer').style.cursor = 'move';
    }

    fitPhotoToFrame() {
        if (!this.userPhoto) return;
        
        this.photoX = 0;
        this.photoY = 0;
        this.photoScale = 1;
        document.getElementById('zoomSlider').value = 1;
        
        this.updatePhotoTransform();
    }

    updateBadgeName(name) {
        const badgeName = document.getElementById('badgeName');
        badgeName.textContent = name || 'Your Name';
    }

    async downloadBadge() {
        const badgeCard = document.getElementById('badgeCard');
        
        try {
            const canvas = await html2canvas(badgeCard, {
                backgroundColor: '#1a1a2e',
                scale: 2,
                useCORS: true,
                allowTaint: true
            });
            
            // Create download link
            const link = document.createElement('a');
            link.download = `aws-scd-badge-${this.currentTemplate}.png`;
            link.href = canvas.toDataURL();
            link.click();
        } catch (error) {
            console.error('Error generating badge:', error);
            alert('Error generating badge. Please try again.');
        }
    }
}

// Initialize the badge maker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BadgeMaker();
});

// Add CSS for slider styling
const style = document.createElement('style');
style.textContent = `
    .slider::-webkit-slider-thumb {
        appearance: none;
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #7D3CFF;
        cursor: pointer;
        transition: all 0.2s ease;
    }
    
    .slider::-webkit-slider-thumb:hover {
        box-shadow: 0 0 10px rgba(125, 60, 255, 0.8);
        transform: scale(1.1);
    }
    
    .slider::-moz-range-thumb {
        height: 20px;
        width: 20px;
        border-radius: 50%;
        background: #7D3CFF;
        cursor: pointer;
        border: none;
        transition: all 0.2s ease;
    }
    
    .slider::-moz-range-thumb:hover {
        box-shadow: 0 0 10px rgba(125, 60, 255, 0.8);
        transform: scale(1.1);
    }
    
    .hover\\:scale-102:hover {
        transform: scale(1.02);
    }
`;
document.head.appendChild(style);