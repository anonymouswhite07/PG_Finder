import React, { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import { Calculator, X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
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
  const [income, setIncome] = useState("30000");
  const [foodBudget, setFoodBudget] = useState("4000");

  const monthlyIncome = Number(income) || 0;
  const recommendedMaxRent = Math.max(0, Math.round(monthlyIncome * 0.35));
  const totalLiving = recommendedMaxRent + (Number(foodBudget) || 0);

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 bg-black/50 justify-center p-5">
        <View className="bg-white dark:bg-slate-900 rounded-2xl p-5">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center">
              <Calculator size={20} color="#4F46E5" />
              <Text className="text-lg font-bold text-slate-900 dark:text-white ml-2">
                Rent Budget Calculator
              </Text>
            </View>
            <Pressable onPress={onClose}>
              <X size={20} color="#64748B" />
            </Pressable>
          </View>

          <Text className="text-xs font-medium text-slate-500 mb-1">Monthly Allowance / Salary (INR)</Text>
          <TextInput
            keyboardType="numeric"
            value={income}
            onChangeText={setIncome}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mb-3"
          />

          <Text className="text-xs font-medium text-slate-500 mb-1">Estimated Monthly Food/Extras (INR)</Text>
          <TextInput
            keyboardType="numeric"
            value={foodBudget}
            onChangeText={setFoodBudget}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mb-4"
          />

          <View className="bg-indigo-50 dark:bg-indigo-950/60 p-4 rounded-xl mb-4">
            <Text className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
              Recommended Max PG Rent (35% rule)
            </Text>
            <Text className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
              {formatINR(recommendedMaxRent)}/mo
            </Text>
            <Text className="text-xs text-slate-600 dark:text-slate-400 mt-1">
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
