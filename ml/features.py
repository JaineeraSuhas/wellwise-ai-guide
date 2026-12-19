"""Model inputs, shared by training and the API."""

TARGET = "Diabetes_binary"

# name -> (lowest, highest) allowed value, in the dataset's own coding
FEATURES = {
    "HighBP": (0, 1), "HighChol": (0, 1), "CholCheck": (0, 1), "BMI": (12, 98),
    "Smoker": (0, 1), "Stroke": (0, 1), "HeartDiseaseorAttack": (0, 1),
    "PhysActivity": (0, 1), "Fruits": (0, 1), "Veggies": (0, 1),
    "HvyAlcoholConsump": (0, 1), "GenHlth": (1, 5), "MentHlth": (0, 30),
    "PhysHlth": (0, 30), "DiffWalk": (0, 1), "Sex": (0, 1), "Age": (1, 13),
}


def age_band(years):
    """The survey groups age: 1 is 18-24, then five-year bands, 13 is 80 and over."""
    return 1 if years < 25 else min((int(years) - 25) // 5 + 2, 13)
