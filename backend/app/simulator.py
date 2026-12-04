

class EngineSimulator:
    def __init__(self):
        self.rpm = 900
        self.speed = 0.0
        self.boost_psi = 0.0
        self.coolant_temp = 85.0
        self.intake_temp = 25.0
        self.throttle_position = 0.0
        self.brake_position = 0.0
        self.gear = 1

    def set_controls(self, throttle, brake):
        self.throttle_position = max(0, min(100, float(throttle)))
        self.brake_position = max(0, min(100, float(brake)))

    def update(self):
        acceleration = (self.throttle_position / 100) * 3.0
        braking = (self.brake_position / 100) * 5.0

        self.speed += acceleration - braking
        self.speed = max(0, min(155, self.speed))

        if self.speed < 20:
            self.gear = 1
        elif self.speed < 40:
            self.gear = 2
        elif self.speed < 65:
            self.gear = 3
        elif self.speed < 90:
            self.gear = 4
        elif self.speed < 120:
            self.gear = 5
        else:
            self.gear = 6

        gear_ratios = {
            1: 3.31,
            2: 1.90,
            3: 1.30,
            4: 0.97,
            5: 0.82,
            6: 0.70
        }

        target_rpm = 900 + (
            self.speed * gear_ratios[self.gear] * 65
        )

        self.rpm += (target_rpm - self.rpm) * 0.25
        self.rpm = max(800, min(6500, self.rpm))

        if self.rpm > 2000 and self.throttle_position > 30:
            target_boost = (self.throttle_position / 100) * 18
        else:
            target_boost = 0

        self.boost_psi += (target_boost - self.boost_psi) * 0.2

        target_coolant = 85 + (self.throttle_position * 0.15)
        self.coolant_temp += (target_coolant - self.coolant_temp) * 0.02

        target_intake = 25 + (self.boost_psi * 1.2)
        self.intake_temp += (target_intake - self.intake_temp) * 0.05

        return {
            "rpm": round(self.rpm),
            "speed": round(self.speed, 1),
            "gear": self.gear,
            "boost_psi": round(self.boost_psi, 2),
            "coolant_temp": round(self.coolant_temp, 1),
            "intake_temp": round(self.intake_temp, 1),
            "throttle_position": round(self.throttle_position, 1)
        }


engine = EngineSimulator()
