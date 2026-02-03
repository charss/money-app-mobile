import { View, TextInput, StyleSheet, Text } from "react-native";

export function BudgetPlanForm({ plan, setPlan }: any) {
  return (
    <View style={formStyles.container}>
      <Text style={formStyles.label}>PLAN NAME</Text>
      <TextInput
        style={formStyles.input}
        placeholder="e.g. February Salary or Japan Trip"
        value={plan.name}
        onChangeText={(t) => setPlan({ ...plan, name: t })}
      />

      <View style={formStyles.row}>
        <View style={{ flex: 1 }}>
          <Text style={formStyles.label}>START DATE</Text>
          <TextInput
            style={formStyles.input}
            value={plan.startDate}
            onChangeText={(t) => setPlan({ ...plan, startDate: t })}
            placeholder="YYYY-MM-DD"
          />
        </View>
        <View style={{ width: 20 }} />
        <View style={{ flex: 1 }}>
          <Text style={formStyles.label}>END DATE</Text>
          <TextInput
            style={formStyles.input}
            value={plan.endDate}
            onChangeText={(t) => setPlan({ ...plan, endDate: t })}
            placeholder="YYYY-MM-DD"
          />
        </View>
      </View>
    </View>
  );
}

const formStyles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 12, fontWeight: "700", color: "#888", marginBottom: 8 },
  input: { 
    fontSize: 16, 
    borderBottomWidth: 1, 
    borderColor: "#eee", 
    paddingVertical: 8, 
    marginBottom: 25 
  },
  row: { flexDirection: "row" }
});