

type inputProps = {
    label:string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export const InputField = ({label,id,...props}:inputProps) =>{
    return(
      <div className="flex items-center gap-4">
        <label htmlFor={id}>{label}</label>
        <input className="w-full border border-slate-500 py-1" key={id} {...props} />
      </div>
    )
}