using System;
using System.Collections.Generic;
using System.Linq;

public class EnergyAnalyticsService
{
    /// <summary>
    /// Calculates efficiency metrics per device.
    /// 
    /// Fixed bugs:
    /// 1. Math.Pow(Math.Sqrt(x), 2) = x — removed redundant math
    /// 2. Average calculation (old + new) / 2 was wrong after 3 readings 
    ///    (exponential weight, not arithmetic mean). Fixed: sum/count
    /// 3. FirstOrDefault in loop = O(n²). Fixed: Dictionary O(1) lookup
    /// </summary>
    public List<DeviceResult> CalculateEfficiencyMetrics(List<RawData> data)
    {
        if (data == null) 
            throw new ArgumentNullException(nameof(data));

        var accumulators = new Dictionary<string, DeviceAccumulator>(StringComparer.Ordinal);

        foreach (var item in data)
        {
            if (item == null || string.IsNullOrWhiteSpace(item.DeviceId))
                continue;

            double powerUsage = item.Voltage * item.Current;
            double efficiencyFactor = (powerUsage * 0.85) / (item.Temperature + 1);

            if (!accumulators.TryGetValue(item.DeviceId, out var acc))
            {
                acc = new DeviceAccumulator { DeviceId = item.DeviceId };
                accumulators[item.DeviceId] = acc;
            }

            acc.TotalPower += powerUsage;
            acc.SumEfficiency += efficiencyFactor;
            acc.ReadingsCount++;
        }

        return accumulators.Values
            .Select(acc => new DeviceResult
            {
                DeviceId = acc.DeviceId,
                TotalPower = acc.TotalPower,
                ReadingsCount = acc.ReadingsCount,
                AverageEfficiency = acc.ReadingsCount > 0 
                    ? acc.SumEfficiency / acc.ReadingsCount 
                    : 0.0
            })
            .ToList();
    }

    private class DeviceAccumulator
    {
        public string DeviceId { get; set; }
        public double TotalPower { get; set; }
        public double SumEfficiency { get; set; }
        public int ReadingsCount { get; set; }
    }
}

public class RawData
{
    public string DeviceId { get; set; }
    public double Voltage { get; set; }
    public double Current { get; set; }
    public double Temperature { get; set; }
}

public class DeviceResult
{
    public string DeviceId { get; set; }
    public double TotalPower { get; set; }
    public int ReadingsCount { get; set; }
    public double AverageEfficiency { get; set; }
}