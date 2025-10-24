// Demo data for offline functionality
export const demoUsers = [
  {
    id: 1,
    email: 'anna@demo.com',
    password: 'demo123',
    displayName: 'Anna',
    userType: 'RESIDENT',
    age: 78,
    allergies: ['Nötter', 'Laktos'],
    preferences: ['Vegetarisk mat', 'Mild kryddning'],
    assignedCaregiver: 2 // Erik is Anna's caregiver
  },
  {
    id: 2,
    email: 'erik@demo.com', 
    password: 'demo123',
    displayName: 'Erik',
    userType: 'CAREGIVER',
    assignedResidents: [1] // Anna is assigned to Erik
  }
];

export const demoReminders = [
  {
    id: 1,
    userId: 1,
    title: 'Ta medicin',
    description: 'Morgonmedicin',
    time: '08:00',
    date: '2025-01-24',
    category: 'MEDICATION',
    isCompleted: false,
    createdBy: 2
  },
  {
    id: 2,
    userId: 1,
    title: 'Lunch',
    description: 'Middag med familjen',
    time: '12:00',
    date: '2025-01-24',
    category: 'MEAL',
    isCompleted: false,
    createdBy: 2
  },
  {
    id: 3,
    userId: 1,
    title: 'Läkarbesök',
    description: 'Kontroll hos doktor',
    time: '14:00',
    date: '2025-01-24',
    category: 'APPOINTMENT',
    isCompleted: false,
    createdBy: 2
  }
];

export const demoMeals = [
  {
    id: 1,
    name: 'Köttbullar med potatismos',
    description: 'Klassisk svensk husmanskost',
    category: 'MAIN',
    allergens: ['Gluten'],
    nutritionInfo: {
      calories: 450,
      protein: 25,
      carbs: 35,
      fat: 20
    }
  },
  {
    id: 2,
    name: 'Fiskgratäng',
    description: 'Lax med gräddsås och broccoli',
    category: 'MAIN',
    allergens: ['Fisk', 'Laktos'],
    nutritionInfo: {
      calories: 380,
      protein: 30,
      carbs: 15,
      fat: 22
    }
  },
  {
    id: 3,
    name: 'Vegetarisk lasagne',
    description: 'Med zucchini och aubergine',
    category: 'MAIN',
    allergens: ['Gluten', 'Laktos'],
    nutritionInfo: {
      calories: 320,
      protein: 18,
      carbs: 28,
      fat: 16
    }
  }
];

// Demo login function that simulates API call
export const demoLogin = async (email, password) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const user = demoUsers.find(u => u.email === email && u.password === password);
  
  if (user) {
    return {
      success: true,
      token: `demo_token_${user.id}`,
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      userType: user.userType
    };
  } else {
    throw new Error('Invalid email or password');
  }
};
