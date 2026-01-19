import { type SubmitHandler, type Path, useForm } from "react-hook-form";
import { useEffect } from "react";
import SelectOption from "./SelectOption";
import { rashi } from "../constants/rashis";
import { dcharts } from "../constants/dcharts";
import { houses } from "../constants/houses";
import { planets } from "../constants/planets";
import { InputField } from "./InputField";

/* =======================
   TYPES
======================= */

type PlanetData = {
  name: string;
  deg?: number;
};

type HouseData = {
  house: number;
  rashi: string;
  planets: PlanetData[];
};

type HousesMap = {
  [house: string]: HouseData;
};

type KundliData = {
  d_chart: string;
  houses: HousesMap;
};

type KundliFormData = {
  personName: string;
  chart: KundliData;
};

/* =======================
   DEFAULT HOUSES
======================= */

const defaultHouses: HousesMap = Object.fromEntries(
  houses.map(h => [
    h.key,
    { house: Number(h.key), rashi: "", planets: [] }
  ])
);

export default function Form() {
  const {
    register,
    handleSubmit,
    setValue,
    watch
  } = useForm<KundliFormData>({
    defaultValues: {
      personName: "",
      chart: {
        d_chart: "D1",
        houses: defaultHouses
      }
    }
  });

  const selectedChart = watch("chart.d_chart");
  const housesWatch = watch("chart.houses");

  /* =======================
     GLOBAL SETS
  ======================= */

  const selectedPlanets = new Set(
    Object.values(housesWatch ?? {})
      .flatMap(h => h.planets?.map(p => p.name))
      .filter(Boolean)
  );

  const selectedRashis = new Set(
    Object.values(housesWatch ?? {})
      .map(h => h.rashi)
      .filter(Boolean)
  );

  /* =======================
     EFFECT: CLEAR DEG IF NOT D1
  ======================= */

  useEffect(() => {
    if (selectedChart !== "D1") {
      Object.entries(housesWatch ?? {}).forEach(([hKey, hVal]) => {
        hVal.planets?.forEach((_, idx) => {
          setValue(
            `chart.houses.${hKey}.planets.${idx}.deg` as Path<KundliFormData>,
            undefined
          );
        });
      });
    }
  }, [selectedChart]);

  /* =======================
     HELPERS
  ======================= */

  const ensurePlanetSlot = (houseKey: string, idx: number) => {
    if (!housesWatch?.[houseKey]?.planets?.[idx]) {
      setValue(
        `chart.houses.${houseKey}.planets.${idx}` as Path<KundliFormData>,
        { name: "" }
      );
    }
  };

  const onSubmit: SubmitHandler<KundliFormData> = data => {
    console.log("Kundli Data:", data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="px-[20%] p-4 bg-slate-200">

      <div className="flex justify-between gap-4  space-y-4">
      <InputField label="Name" {...register("personName", { required: true })} />
      <InputField label="Names" {...register("personName", { required: true })} />
      </div>
    

      {/* =======================
          D CHART
      ======================= */}
      <SelectOption
        options={dcharts}
        {...register("chart.d_chart", { required: true })}
      />

      {/* =======================
          HOUSES
      ======================= */}
      <div className="grid md:grid-cols-2 gap-4">
        {houses.map(house => (
          <div key={house.key} className="p-3 border rounded-md bg-white">
            <h4 className="text-xl font-semibold mb-2">{house.value}</h4>

            <input
              type="hidden"
              value={house.key}
              {...register(
                `chart.houses.${house.key}.house` as Path<KundliFormData>,
                { valueAsNumber: true }
              )}
            />

            {/* RASHI */}
            <SelectOption
              placeholder="Select your Rashi"
              options={rashi.map(r => ({
                ...r,
                disabled:
                  selectedRashis.has(r.key) &&
                  housesWatch?.[house.key]?.rashi !== r.key
              }))}
              {...register(
                `chart.houses.${house.key}.rashi` as Path<KundliFormData>
              )}
            />

            {/* =======================
                PLANETS
            ======================= */}
            <div className="flex flex-wrap gap-2 mt-3">
              {planets.map((p, idx) => {
                const currentPlanet =
                  housesWatch?.[house.key]?.planets?.[idx]?.name;

                const isSelected = currentPlanet === p.key;
                const isUsedElsewhere =
                  selectedPlanets.has(p.key) && !isSelected;

                return (
                  <div key={p.key} className="flex flex-col">
                    <button
                      type="button"
                      disabled={isUsedElsewhere}
                      className={`px-3 py-1 rounded border
                        ${isSelected ? "bg-indigo-600 text-white" : "bg-gray-200"}
                        ${isUsedElsewhere ? "opacity-40 cursor-not-allowed" : ""}
                      `}
                      onClick={() => {
                        ensurePlanetSlot(house.key, idx);

                        if (isSelected) {
                          setValue(
                            `chart.houses.${house.key}.planets.${idx}.name` as Path<KundliFormData>,
                            ""
                          );
                          setValue(
                            `chart.houses.${house.key}.planets.${idx}.deg` as Path<KundliFormData>,
                            undefined
                          );
                        } else {
                          Object.entries(housesWatch ?? {}).forEach(
                            ([hKey, hVal]) => {
                              hVal.planets?.forEach((pl, i) => {
                                if (pl.name === p.key) {
                                  setValue(
                                    `chart.houses.${hKey}.planets.${i}.name` as Path<KundliFormData>,
                                    ""
                                  );
                                  setValue(
                                    `chart.houses.${hKey}.planets.${i}.deg` as Path<KundliFormData>,
                                    undefined
                                  );
                                }
                              });
                            }
                          );

                          setValue(
                            `chart.houses.${house.key}.planets.${idx}.name` as Path<KundliFormData>,
                            p.key
                          );
                        }
                      }}
                    >
                      {p.value} {isSelected && "✕"}
                    </button>

                    {/* DEGREE — ONLY D1 */}
                    {isSelected && selectedChart === "D1" && (
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        max={30}
                        className="mt-1 p-1 border rounded text-sm"
                        placeholder="Degree"
                        {...register(
                          `chart.houses.${house.key}.planets.${idx}.deg` as Path<KundliFormData>,
                          { valueAsNumber: true }
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        className="mt-6 px-6 py-2 bg-green-600 text-white rounded-md"
      >
        Save Kundli
      </button>
    </form>
  );
}
