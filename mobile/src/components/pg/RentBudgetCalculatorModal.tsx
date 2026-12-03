import React, { useState } from "react";
import { Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Calculator, X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { useAppTheme } from "@/components/ui/SafeScreen";
import { formatINR } from "@/utils/format";

export function RentBudgetCalculatorModal({
  visible,
  onClose,
  onApplyBudget,
}: {
  visible: boolean;
  onClose: () => void;
  onApplyBudget: (maxRent: number) => void;
}) {
  const theme = useAppTheme();
  const [income, setIncome] = useState("30000");
  const [foodBudget, setFoodBudget] = useState("4000");

  const monthlyIncome = Number(income) || 0;
  const recommendedMaxRent = Math.max(0, Math.round(monthlyIncome * 0.35));
  const totalLiving = recommendedMaxRent + (Number(foodBudget) || 0);

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 20 }}>
        <View style={{ backgroundColor: theme.surface, borderRadius: 24, padding: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Calculator size={20} color={theme.primary} />
              <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginLeft: 8 }}>
                Rent Budget Calculator
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary, marginBottom: 4 }}>
            Monthly Allowance / Salary (INR)
          </Text>
          <TextInput
            keyboardType="numeric"
            value={income}
            onChangeText={setIncome}
            style={{
              height: 46,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: theme.bg,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              color: theme.text,
              marginBottom: 12,
            }}
          />

          <Text style={{ fontSize: 12, fontWeight: "600", color: theme.textSecondary, marginBottom: 4 }}>
            Estimated Monthly Food/Extras (INR)
          </Text>
          <TextInput
            keyboardType="numeric"
            value={foodBudget}
            onChangeText={setFoodBudget}
            style={{
              height: 46,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: theme.bg,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              color: theme.text,
              marginBottom: 16,
            }}
          />

          <View style={{ backgroundColor: theme.primarySoft, padding: 16, borderRadius: 16, marginBottom: 16 }}>
            <Text style={{ fontSize: 12, color: theme.primary, fontWeight: "700" }}>
              Recommended Max PG Rent (35% rule)
            </Text>
            <Text style={{ fontSize: 24, fontWeight: "900", color: theme.primary, marginTop: 4 }}>
              {formatINR(recommendedMaxRent)}/mo
            </Text>
            <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
              Estimated total monthly spend: {formatINR(totalLiving)}
            </Text>
          </View>

          <Button
            title="Find PGs Within Budget"
            onPress={() => {
              onApplyBudget(recommendedMaxRent);
              onClose();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}
