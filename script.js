// Application State
let subjects = [];

// DOM Elements
const studentNameInput = document.getElementById('studentName');
const subjectsList = document.getElementById('subjectsList');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const resultsSection = document.getElementById('resultsSection');
const overallScore = document.getElementById('overallScore');
const overallGrade = document.getElementById('overallGrade');
const gpaDisplay = document.getElementById('gpa');
const subjectCards = document.getElementById('subjectCards');
const chartContainer = document.getElementById('chartContainer');
const insightsList = document.getElementById('insightsList');

// Initialize
addSubjectBtn.addEventListener('click', addSubject);
studentNameInput.addEventListener('input', updateResults);

// Add a new subject
function addSubject() {
    const subjectId = Date.now();
    const subject = {
        id: subjectId,
        name: '',
        grades: []
    };
    subjects.push(subject);
    renderSubjects();
    updateResults();
    
    // Focus on the new subject's name input
    setTimeout(() => {
        const newSubjectInput = document.querySelector(`input[data-id="${subjectId}"]`);
        if (newSubjectInput) {
            newSubjectInput.focus();
        }
    }, 100);
}

// Remove a subject
function removeSubject(id) {
    subjects = subjects.filter(subject => subject.id !== id);
    renderSubjects();
    updateResults();
}

// Render all subjects in the input section
function renderSubjects() {
    // Save current input values before clearing
    const savedGradeInputs = {};
    const savedNameInputs = {};
    
    const existingGradeInputs = subjectsList.querySelectorAll('.grade-input');
    existingGradeInputs.forEach(input => {
        const subjectId = parseInt(input.getAttribute('data-subject-id'));
        const value = input.value;
        if (value && value.trim() !== '') {
            savedGradeInputs[subjectId] = value;
        }
    });
    
    const existingNameInputs = subjectsList.querySelectorAll('.subject-name-input');
    existingNameInputs.forEach(input => {
        const subjectId = parseInt(input.getAttribute('data-id'));
        const value = input.value;
        // Only save if it's different from the stored subject name (user was typing)
        const subject = subjects.find(s => s.id === subjectId);
        if (subject && value !== subject.name) {
            savedNameInputs[subjectId] = value;
        }
    });
    
    subjectsList.innerHTML = '';
    
    subjects.forEach(subject => {
        const subjectDiv = document.createElement('div');
        subjectDiv.className = 'subject-item';
        
        subjectDiv.innerHTML = `
            <div class="subject-item-header">
                <input type="text" 
                       class="subject-name-input" 
                       placeholder="Subject name (e.g., Mathematics)"
                       value="${subject.name}"
                       data-id="${subject.id}">
                <button class="btn btn-danger" onclick="removeSubject(${subject.id})">Remove</button>
            </div>
            <div class="grades-input">
                <label>Grades:</label>
                <input type="number" 
                       class="grade-input" 
                       placeholder="0-100"
                       min="0" 
                       max="100"
                       step="0.1"
                       data-subject-id="${subject.id}"
                       data-grade-index="${subject.grades.length}"
                       value="">
                <span class="grade-hint" style="color: #666; font-size: 0.9em;">Enter scores (0-100), press Enter to add</span>
                <span class="grade-error" style="display: none; color: #e74c3c; font-size: 0.9em; font-weight: 600; margin-left: 10px;">Invalid! Enter 0-100 only</span>
            </div>
            <div class="grades-list" data-subject-id="${subject.id}" id="grades-list-${subject.id}"></div>
        `;
        
        subjectsList.appendChild(subjectDiv);
        
        // Add event listeners
        const nameInput = subjectDiv.querySelector('.subject-name-input');
        nameInput.addEventListener('input', (e) => {
            subject.name = e.target.value;
            updateResults();
        });
        
        const gradeInput = subjectDiv.querySelector('.grade-input');
        const gradeError = subjectDiv.querySelector('.grade-error');
        const gradeHint = subjectDiv.querySelector('.grade-hint');
        
        // Validate and add grade on Enter
        gradeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = parseFloat(e.target.value);
                if (!isNaN(value) && value >= 0 && value <= 100) {
                    // Add grade to the subject
                    subject.grades.push(value);
                    // Clear input
                    e.target.value = '';
                    e.target.classList.remove('error');
                    if (gradeError) gradeError.style.display = 'none';
                    if (gradeHint) gradeHint.style.display = 'inline';
                    
                    // Immediately update grades display
                    renderSubjectGrades(subject.id);
                    updateResults();
                } else {
                    // Show error for invalid input
                    gradeInput.classList.add('error');
                    if (gradeError) {
                        gradeError.style.display = 'inline';
                        gradeHint.style.display = 'none';
                    }
                    setTimeout(() => {
                        gradeInput.classList.remove('error');
                        if (gradeError) gradeError.style.display = 'none';
                        if (gradeHint) gradeHint.style.display = 'inline';
                    }, 3000);
                }
            }
        });
        
        // Validate on input to prevent invalid values
        gradeInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
                if (value < 0) {
                    e.target.value = 0;
                } else if (value > 100) {
                    e.target.value = 100;
                }
                // Clear error when valid input is being entered
                if (value >= 0 && value <= 100) {
                    e.target.classList.remove('error');
                    if (gradeError) gradeError.style.display = 'none';
                    if (gradeHint) gradeHint.style.display = 'inline';
                }
            }
        });
        
        // Validate on blur
        gradeInput.addEventListener('blur', (e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value)) {
                if (value < 0) {
                    e.target.value = 0;
                } else if (value > 100) {
                    e.target.value = 100;
                }
            } else if (e.target.value.trim() !== '') {
                // If non-numeric value entered, clear it
                e.target.value = '';
            }
        });
        
        renderSubjectGrades(subject.id);
        
        // Restore saved grade input value if it exists
        if (savedGradeInputs[subject.id] !== undefined) {
            const gradeInput = subjectDiv.querySelector('.grade-input');
            if (gradeInput) {
                gradeInput.value = savedGradeInputs[subject.id];
            }
        }
        
        // Restore saved name input value if it exists
        if (savedNameInputs[subject.id] !== undefined) {
            nameInput.value = savedNameInputs[subject.id];
        }
    });
}

// Render grades for a specific subject
function renderSubjectGrades(subjectId) {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) {
        return;
    }
    
    // Try multiple ways to find the grades list element
    let gradesList = document.getElementById(`grades-list-${subjectId}`);
    if (!gradesList) {
        gradesList = document.querySelector(`.grades-list[data-subject-id="${subjectId}"]`);
    }
    if (!gradesList) {
        gradesList = document.querySelector(`.grades-list[data-subject-id="${parseInt(subjectId)}"]`);
    }
    if (!gradesList) {
        // If still not found, try to find it by searching all grade lists
        const allGradeLists = document.querySelectorAll('.grades-list');
        for (let list of allGradeLists) {
            const listSubjectId = parseInt(list.getAttribute('data-subject-id'));
            if (listSubjectId === subjectId || listSubjectId === parseInt(subjectId)) {
                gradesList = list;
                break;
            }
        }
    }
    if (!gradesList) {
        return;
    }
    
    // Check if grades array exists and has items
    if (!subject.grades || subject.grades.length === 0) {
        gradesList.innerHTML = '';
        return;
    }
    
    // Calculate average
    const avg = calculateSubjectAverage(subject);
    
    // Show success message and grades
    gradesList.innerHTML = 
        `<div style="color: #27ae60; font-size: 0.9em; margin-bottom: 10px; font-weight: 600;">✓ ${subject.grades.length} grade${subject.grades.length !== 1 ? 's' : ''} entered</div>` +
        subject.grades.map((grade, index) => {
            return `
                <div style="display: inline-block; margin: 8px 12px 8px 0; padding: 10px 16px; background: white; border-radius: 8px; border: 2px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.05); transition: all 0.2s;">
                    <span style="font-size: 1.05em; font-weight: 600; color: #333;">${grade}%</span>
                    <button onclick="removeGrade(${subjectId}, ${index})" 
                            style="margin-left: 10px; background: #e74c3c; color: white; border: none; border-radius: 5px; padding: 4px 10px; cursor: pointer; font-size: 0.9em; font-weight: 600; transition: all 0.2s;" 
                            onmouseover="this.style.background='#c0392b'; this.style.transform='scale(1.1)'" 
                            onmouseout="this.style.background='#e74c3c'; this.style.transform='scale(1)'">×</button>
                </div>
            `;
        }).join('') + 
        `<div style="margin-top: 15px; padding: 12px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; font-weight: 600; font-size: 1.1em; text-align: center; box-shadow: 0 3px 10px rgba(102, 126, 234, 0.3);">Average: ${avg.toFixed(1)}%</div>`;
}

// Remove a grade from a subject
function removeGrade(subjectId, gradeIndex) {
    const subject = subjects.find(s => s.id === subjectId);
    if (subject) {
        subject.grades.splice(gradeIndex, 1);
        renderSubjectGrades(subjectId);
        updateResults();
    }
}

// Calculate average for a subject
function calculateSubjectAverage(subject) {
    if (subject.grades.length === 0) return 0;
    const sum = subject.grades.reduce((a, b) => a + b, 0);
    return sum / subject.grades.length;
}

// Get grade letter from percentage
function getGradeLetter(percentage) {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
}

// Get grade point from percentage
function getGradePoint(percentage) {
    if (percentage >= 90) return 4.0;
    if (percentage >= 80) return 3.0;
    if (percentage >= 70) return 2.0;
    if (percentage >= 60) return 1.0;
    return 0.0;
}

// Get performance category
function getPerformanceCategory(percentage) {
    if (percentage >= 90) return 'excellent';
    if (percentage >= 80) return 'good';
    if (percentage >= 70) return 'average';
    return 'poor';
}

// Calculate overall performance
function calculateOverallPerformance() {
    // Include subjects with grades, even if name is empty
    const validSubjects = subjects.filter(s => s.grades.length > 0);
    
    if (validSubjects.length === 0) {
        return {
            average: 0,
            gpa: 0,
            grade: '-',
            count: 0
        };
    }
    
    const averages = validSubjects.map(s => calculateSubjectAverage(s));
    const overallAverage = averages.reduce((a, b) => a + b, 0) / averages.length;
    
    const gradePoints = validSubjects.map(s => getGradePoint(calculateSubjectAverage(s)));
    const gpa = gradePoints.reduce((a, b) => a + b, 0) / gradePoints.length;
    
    return {
        average: overallAverage,
        gpa: gpa,
        grade: getGradeLetter(overallAverage),
        count: validSubjects.length
    };
}

// Update all results
function updateResults() {
    const performance = calculateOverallPerformance();
    // Show results if there are any subjects with grades, even if name is empty
    const validSubjects = subjects.filter(s => s.grades.length > 0);
    
    // Only hide if there are no subjects at all, or no subjects with any grades
    if (subjects.length === 0 || validSubjects.length === 0) {
        resultsSection.style.display = 'none';
        return;
    }
    
    resultsSection.style.display = 'block';
    
    // Update overall performance
    overallScore.textContent = performance.average.toFixed(1);
    overallGrade.textContent = performance.grade;
    gpaDisplay.textContent = performance.gpa.toFixed(2);
    
    // Update subject cards
    renderSubjectCards(validSubjects);
    
    // Update chart
    renderChart(validSubjects);
    
    // Update insights
    renderInsights(validSubjects, performance);
}

// Render subject cards
function renderSubjectCards(validSubjects) {
    subjectCards.innerHTML = '';
    
    validSubjects.forEach(subject => {
        const average = calculateSubjectAverage(subject);
        const grade = getGradeLetter(average);
        const category = getPerformanceCategory(average);
        
        // Use subject name or default if empty
        const displayName = subject.name.trim() !== '' ? subject.name : 'Unnamed Subject';
        
        const card = document.createElement('div');
        card.className = `subject-card ${category}`;
        card.innerHTML = `
            <div class="subject-card-header">
                <span class="subject-name">${displayName}</span>
                <div>
                    <span class="subject-score">${average.toFixed(1)}%</span>
                    <span class="subject-grade">${grade}</span>
                </div>
            </div>
            <div class="subject-details">
                <span>${subject.grades.length} grade${subject.grades.length !== 1 ? 's' : ''}</span>
                <span>GPA: ${getGradePoint(average).toFixed(1)}</span>
            </div>
        `;
        
        subjectCards.appendChild(card);
    });
}

// Render performance chart
function renderChart(validSubjects) {
    chartContainer.innerHTML = '';
    
    // Sort by performance (highest first)
    const sortedSubjects = [...validSubjects].sort((a, b) => 
        calculateSubjectAverage(b) - calculateSubjectAverage(a)
    );
    
    sortedSubjects.forEach(subject => {
        const average = calculateSubjectAverage(subject);
        const category = getPerformanceCategory(average);
        
        // Use subject name or default if empty
        const displayName = subject.name.trim() !== '' ? subject.name : 'Unnamed Subject';
        
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.innerHTML = `
            <div class="chart-label">${displayName}</div>
            <div class="chart-visual">
                <div class="chart-fill ${category}-fill" style="width: ${average}%">
                    ${average >= 5 ? average.toFixed(1) + '%' : ''}
                </div>
            </div>
            <div class="chart-value">${average.toFixed(1)}%</div>
        `;
        
        chartContainer.appendChild(bar);
    });
}

// Render insights
function renderInsights(validSubjects, overallPerformance) {
    insightsList.innerHTML = '';
    
    const insights = [];
    
    // Overall performance insight
    if (overallPerformance.average >= 90) {
        insights.push('🎉 <strong>Excellent Performance!</strong> The student is performing exceptionally well across all subjects.');
    } else if (overallPerformance.average >= 80) {
        insights.push('👍 <strong>Good Performance</strong> The student is performing well. Keep up the good work!');
    } else if (overallPerformance.average >= 70) {
        insights.push('📚 <strong>Average Performance</strong> There is room for improvement. Consider additional study time.');
    } else {
        insights.push('⚠️ <strong>Needs Improvement</strong> The student may benefit from additional support and focused study.');
    }
    
    // Subject-specific insights
    const subjectAverages = validSubjects.map(s => ({
        name: s.name.trim() !== '' ? s.name : 'Unnamed Subject',
        average: calculateSubjectAverage(s)
    }));
    
    const highest = subjectAverages.reduce((a, b) => a.average > b.average ? a : b);
    const lowest = subjectAverages.reduce((a, b) => a.average < b.average ? a : b);
    
    if (highest.average >= 85) {
        insights.push(`⭐ <strong>Strongest Subject:</strong> ${highest.name} (${highest.average.toFixed(1)}%) - This is the student's best performing subject.`);
    }
    
    if (lowest.average < 70 && highest.name !== lowest.name) {
        insights.push(`📉 <strong>Needs Attention:</strong> ${lowest.name} (${lowest.average.toFixed(1)}%) - This subject may require additional focus.`);
    }
    
    // GPA insight
    if (overallPerformance.gpa >= 3.5) {
        insights.push(`🏆 <strong>High GPA:</strong> ${overallPerformance.gpa.toFixed(2)} - The student maintains a strong academic standing.`);
    } else if (overallPerformance.gpa < 2.0) {
        insights.push(`📊 <strong>GPA Alert:</strong> ${overallPerformance.gpa.toFixed(2)} - Consider academic support and intervention strategies.`);
    }
    
    // Performance consistency
    const averages = subjectAverages.map(s => s.average);
    const range = Math.max(...averages) - Math.min(...averages);
    
    if (range < 10) {
        insights.push('📊 <strong>Consistent Performance:</strong> The student shows consistent performance across all subjects.');
    } else if (range > 20) {
        insights.push('📊 <strong>Variable Performance:</strong> There is significant variation between subjects. Focus on balancing performance.');
    }
    
    // Render insights
    insights.forEach(insight => {
        const item = document.createElement('div');
        item.className = 'insight-item';
        item.innerHTML = insight;
        insightsList.appendChild(item);
    });
}

// Make functions globally accessible for inline event handlers
window.removeSubject = removeSubject;
window.removeGrade = removeGrade;

